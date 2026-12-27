-- Dey Opticals Supabase Postgres Schema, RLS Policies, and Auth Triggers
-- Run this in Supabase SQL Editor or via psql against your DATABASE_URL.

-- 1. Helper trigger functions
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 2. Profiles (linked 1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '',
  email text not null unique,
  phone text,
  role text not null default 'customer' check (role in ('customer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_profiles_updated_at on public.profiles;
create trigger set_profiles_updated_at
  before update on public.profiles
  for each row
  execute function public.set_updated_at();

-- Prevent authenticated users from escalating their own role via Data API
create or replace function public.prevent_profile_role_change()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  jwt_role text;
begin
  if new.role is distinct from old.role then
    jwt_role := coalesce(
      nullif(current_setting('request.jwt.claim.role', true), ''),
      nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role',
      ''
    );

    if jwt_role <> 'service_role'
       and current_user not in ('postgres', 'supabase_admin', 'service_role') then
      raise exception 'Only administrators can change user roles';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists prevent_profile_role_change_trigger on public.profiles;
create trigger prevent_profile_role_change_trigger
  before update on public.profiles
  for each row
  execute function public.prevent_profile_role_change();

-- Automatically create a profile row when a Supabase Auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, name, email, phone, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'name', ''),
    coalesce(new.email, ''),
    new.raw_user_meta_data ->> 'phone',
    coalesce(
      nullif(new.raw_app_meta_data ->> 'role', ''),
      'customer'
    )
  )
  on conflict (id) do update
  set
    name = excluded.name,
    email = excluded.email,
    phone = coalesce(excluded.phone, public.profiles.phone);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- 3. Saved customer addresses
create table if not exists public.addresses (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles (id) on delete cascade,
  name text not null,
  phone text not null,
  address text not null,
  city text not null,
  state text not null,
  pincode text not null,
  created_at timestamptz not null default now()
);

create index if not exists addresses_user_id_idx on public.addresses (user_id);

-- 4. Products catalog
create table if not exists public.products (
  id bigint generated always as identity primary key,
  name text not null,
  slug text not null unique,
  brand text not null,
  category text not null check (
    category in (
      'eyeglasses',
      'sunglasses',
      'contact-lenses',
      'kids-glasses',
      'computer-glasses',
      'reading-glasses',
      'sports-glasses'
    )
  ),
  frame_shape text not null check (
    frame_shape in (
      'rectangle',
      'cat-eye',
      'aviator',
      'geometric',
      'round',
      'clubmaster',
      'square'
    )
  ),
  price numeric(12, 2) not null check (price >= 0),
  mrp numeric(12, 2) not null check (mrp >= 0),
  discount_percent integer not null default 0 check (discount_percent >= 0 and discount_percent <= 100),
  stock_count integer not null default 0 check (stock_count >= 0),
  images text[] not null default '{}',
  colors text[] not null default '{}',
  tryon_enabled boolean not null default false,
  tryon_overlay_url text,
  tryon_aspect_ratio numeric(6, 3) not null default 2.400,
  tryon_scale_factor numeric(5, 3) not null default 2.150,
  tryon_offset_x numeric(6, 3) not null default 0.000,
  tryon_offset_y numeric(6, 3) not null default 0.000,
  tryon_color_variants jsonb not null default '[]'::jsonb,
  description text not null,
  features text[] not null default '{}',
  is_new_arrival boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.products
  add column if not exists colors text[] not null default '{}',
  add column if not exists tryon_enabled boolean not null default false,
  add column if not exists tryon_overlay_url text,
  add column if not exists tryon_aspect_ratio numeric(6, 3) not null default 2.400,
  add column if not exists tryon_scale_factor numeric(5, 3) not null default 2.150,
  add column if not exists tryon_offset_x numeric(6, 3) not null default 0.000,
  add column if not exists tryon_offset_y numeric(6, 3) not null default 0.000,
  add column if not exists tryon_color_variants jsonb not null default '[]'::jsonb;

create index if not exists products_category_idx on public.products (category);
create index if not exists products_frame_shape_idx on public.products (frame_shape);
create index if not exists products_created_at_idx on public.products (created_at desc);
create index if not exists products_discount_partial_idx
  on public.products (discount_percent)
  where discount_percent > 0;

drop trigger if exists set_products_updated_at on public.products;
create trigger set_products_updated_at
  before update on public.products
  for each row
  execute function public.set_updated_at();

-- 5. Orders & Order Items
create table if not exists public.orders (
  id bigint generated always as identity primary key,
  user_id uuid references public.profiles (id) on delete set null,
  razorpay_order_id text not null unique,
  payment_id text,
  shipping_address jsonb not null,
  subtotal numeric(12, 2) not null check (subtotal >= 0),
  total numeric(12, 2) not null check (total >= 0),
  order_status text not null default 'pending' check (
    order_status in ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled')
  ),
  payment_status text not null default 'pending' check (
    payment_status in ('pending', 'captured', 'failed', 'refunded')
  ),
  webhook_log jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists orders_user_id_idx on public.orders (user_id);
create index if not exists orders_order_status_idx on public.orders (order_status);
create index if not exists orders_created_at_idx on public.orders (created_at desc);

drop trigger if exists set_orders_updated_at on public.orders;
create trigger set_orders_updated_at
  before update on public.orders
  for each row
  execute function public.set_updated_at();

create table if not exists public.order_items (
  id bigint generated always as identity primary key,
  order_id bigint not null references public.orders (id) on delete cascade,
  product_id bigint references public.products (id) on delete set null,
  name text not null,
  image text not null,
  price numeric(12, 2) not null check (price >= 0),
  quantity integer not null check (quantity > 0),
  slug text not null
);

create index if not exists order_items_order_id_idx on public.order_items (order_id);
create index if not exists order_items_product_id_idx on public.order_items (product_id);

-- 6. Home Eye Test Bookings
create table if not exists public.bookings (
  id bigint generated always as identity primary key,
  name text not null,
  phone text not null,
  address text not null,
  date text not null,
  time_slot text not null check (time_slot in ('Morning', 'Afternoon', 'Evening')),
  status text not null default 'pending' check (
    status in ('pending', 'confirmed', 'completed', 'cancelled')
  ),
  created_at timestamptz not null default now()
);

create index if not exists bookings_created_at_idx on public.bookings (created_at desc);

-- 7. Contact Messages
create table if not exists public.messages (
  id bigint generated always as identity primary key,
  name text not null,
  email text not null,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists messages_created_at_idx on public.messages (created_at desc);

-- 8. Newsletter Subscribers
create table if not exists public.newsletter_subscribers (
  id bigint generated always as identity primary key,
  email text not null unique,
  created_at timestamptz not null default now()
);

-- 9. Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.addresses enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.bookings enable row level security;
alter table public.messages enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Profiles policies
drop policy if exists "Users can view their own profile" on public.profiles;
create policy "Users can view their own profile"
  on public.profiles for select
  to authenticated
  using ((select auth.uid()) = id);

drop policy if exists "Admins can view all profiles" on public.profiles;
create policy "Admins can view all profiles"
  on public.profiles for select
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Users can update their own profile" on public.profiles;
create policy "Users can update their own profile"
  on public.profiles for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- Addresses policies
drop policy if exists "Users can view their own addresses" on public.addresses;
create policy "Users can view their own addresses"
  on public.addresses for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users can insert their own addresses" on public.addresses;
create policy "Users can insert their own addresses"
  on public.addresses for insert
  to authenticated
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can update their own addresses" on public.addresses;
create policy "Users can update their own addresses"
  on public.addresses for update
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users can delete their own addresses" on public.addresses;
create policy "Users can delete their own addresses"
  on public.addresses for delete
  to authenticated
  using ((select auth.uid()) = user_id);

-- Products policies
drop policy if exists "Anyone can view products" on public.products;
create policy "Anyone can view products"
  on public.products for select
  to anon, authenticated
  using (true);

drop policy if exists "Admins can insert products" on public.products;
create policy "Admins can insert products"
  on public.products for insert
  to authenticated
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can update products" on public.products;
create policy "Admins can update products"
  on public.products for update
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can delete products" on public.products;
create policy "Admins can delete products"
  on public.products for delete
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Orders policies
drop policy if exists "Users can view their own orders" on public.orders;
create policy "Users can view their own orders"
  on public.orders for select
  to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Admins can view all orders" on public.orders;
create policy "Admins can view all orders"
  on public.orders for select
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can update orders" on public.orders;
create policy "Admins can update orders"
  on public.orders for update
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Order items policies
drop policy if exists "Users can view their own order items" on public.order_items;
create policy "Users can view their own order items"
  on public.order_items for select
  to authenticated
  using (
    exists (
      select 1
      from public.orders
      where orders.id = order_items.order_id
        and orders.user_id = (select auth.uid())
    )
  );

drop policy if exists "Admins can view all order items" on public.order_items;
create policy "Admins can view all order items"
  on public.order_items for select
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Bookings policies (public insert via storefront API, admin-only read/update)
drop policy if exists "Anyone can create a booking" on public.bookings;
create policy "Anyone can create a booking"
  on public.bookings for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admins can view bookings" on public.bookings;
create policy "Admins can view bookings"
  on public.bookings for select
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can update bookings" on public.bookings;
create policy "Admins can update bookings"
  on public.bookings for update
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Messages policies (public insert via storefront API, admin-only read/update)
drop policy if exists "Anyone can submit a message" on public.messages;
create policy "Anyone can submit a message"
  on public.messages for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admins can view messages" on public.messages;
create policy "Admins can view messages"
  on public.messages for select
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "Admins can update messages" on public.messages;
create policy "Admins can update messages"
  on public.messages for update
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- Newsletter policies (admin-only read; inserts handled via server secret key)
drop policy if exists "Admins can view newsletter subscribers" on public.newsletter_subscribers;
create policy "Admins can view newsletter subscribers"
  on public.newsletter_subscribers for select
  to authenticated
  using ((select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

-- 10. Explicit Data API grants
grant usage on schema public to anon, authenticated, service_role;
grant select on public.products to anon, authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select, insert, update, delete on public.addresses to authenticated;
grant select on public.orders, public.order_items to authenticated;
grant insert on public.bookings, public.messages to anon, authenticated;
grant all privileges on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to anon, authenticated, service_role;

-- 11. Storage bucket & RLS policies for product images (public read, admin-only write, WebP <= 150 KB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-image', 'product-image', true, 153600, array['image/webp'])
on conflict (id) do update
set
  public = true,
  file_size_limit = 153600,
  allowed_mime_types = array['image/webp'];

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'product-image');

drop policy if exists "Admins can upload product images" on storage.objects;
create policy "Admins can upload product images"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'product-image'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Admins can update product images" on storage.objects;
create policy "Admins can update product images"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'product-image'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  with check (
    bucket_id = 'product-image'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Admins can delete product images" on storage.objects;
create policy "Admins can delete product images"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'product-image'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

-- 12. Storage bucket & RLS policies for transparent 2D Try-On PNG overlays
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('tryon-assets', 'tryon-assets', true, 2097152, array['image/png'])
on conflict (id) do update
set
  public = true,
  file_size_limit = 2097152,
  allowed_mime_types = array['image/png'];

drop policy if exists "Public can view tryon assets" on storage.objects;
create policy "Public can view tryon assets"
  on storage.objects for select
  to anon, authenticated
  using (bucket_id = 'tryon-assets');

drop policy if exists "Admins can upload tryon assets" on storage.objects;
create policy "Admins can upload tryon assets"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'tryon-assets'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Admins can update tryon assets" on storage.objects;
create policy "Admins can update tryon assets"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'tryon-assets'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  )
  with check (
    bucket_id = 'tryon-assets'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );

drop policy if exists "Admins can delete tryon assets" on storage.objects;
create policy "Admins can delete tryon assets"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'tryon-assets'
    and (select auth.jwt() -> 'app_metadata' ->> 'role') = 'admin'
  );
