# Database Documentation

Dey Opticals uses **Supabase Postgres** with Row Level Security (RLS) enabled on every table in the `public` schema. The canonical schema lives in [`supabase/schema.sql`](./supabase/schema.sql).

## Tables & Relationships

| Table | Primary Key | Foreign Keys | Description |
| :--- | :--- | :--- | :--- |
| `public.profiles` | `id (uuid)` | `auth.users(id)` `ON DELETE CASCADE` | Customer & admin profiles synced via `on_auth_user_created` trigger. Includes `role` (`'customer' \| 'admin'`). |
| `public.addresses` | `id (bigint identity)` | `public.profiles(id)` `ON DELETE CASCADE` | Saved delivery addresses per customer. |
| `public.products` | `id (bigint identity)` | — | Eyewear catalog (`slug` unique, `category`, `frame_shape`, `price`, `mrp`, `discount_percent`, `stock_count`, `images[]`, `features[]`, `is_new_arrival`). |
| `public.orders` | `id (bigint identity)` | `public.profiles(id)` `ON DELETE SET NULL` | Orders (`razorpay_order_id` unique, `payment_id`, `shipping_address jsonb`, `subtotal`, `total`, `order_status`, `payment_status`, `webhook_log jsonb`). |
| `public.order_items` | `id (bigint identity)` | `orders(id)` `CASCADE`, `products(id)` `SET NULL` | Line items captured at purchase time (`name`, `image`, `price`, `quantity`, `slug`). |
| `public.bookings` | `id (bigint identity)` | — | Home Eye Test appointment requests (`time_slot`, `status`). |
| `public.messages` | `id (bigint identity)` | — | Customer contact inquiries (`is_read` flag). |
| `public.newsletter_subscribers` | `id (bigint identity)` | — | Newsletter email subscriptions (`email` unique). |

## Triggers & Security Functions
- **`public.set_updated_at()`**: Automatically refreshes `updated_at` on `profiles`, `products`, and `orders`.
- **`public.prevent_profile_role_change()`**: Prevents authenticated non-`service_role` users from elevating their own `profiles.role` via the Data API.
- **`public.handle_new_user()`** (`SECURITY DEFINER`, `set search_path = ''`): Automatically creates/syncs a `public.profiles` row whenever a user is created in `auth.users`. Always assigns `role` from `raw_app_meta_data` (default `'customer'`), never from user-editable `raw_user_meta_data`.

## Row Level Security (RLS) Summary
- **`products`**: Public `SELECT` (`anon`, `authenticated`); `INSERT`/`UPDATE`/`DELETE` restricted to admins (`auth.jwt() -> 'app_metadata' ->> 'role' = 'admin'`).
- **`profiles`**: Users can `SELECT` and `UPDATE` only their own row (`(select auth.uid()) = id`); admins can `SELECT` all profiles.
- **`addresses`**: Authenticated users have full CRUD only on rows where `(select auth.uid()) = user_id`.
- **`orders` & `order_items`**: Authenticated users can `SELECT` only their own orders/items; admins can `SELECT` and `UPDATE` all orders. Inserts during checkout & Razorpay webhooks run strictly server-side using `SUPABASE_SECRET_KEY`.
- **`bookings` & `messages`**: Public `INSERT` (`anon`, `authenticated`); `SELECT` and `UPDATE` restricted to admins.
- **`newsletter_subscribers`**: Admin-only `SELECT`; subscriptions are inserted server-side via `/api/newsletter`.

## Indexes
- Foreign keys: `addresses(user_id)`, `orders(user_id)`, `order_items(order_id)`, `order_items(product_id)`
- Catalog & filtering: `products(category)`, `products(frame_shape)`, `products(created_at desc)`, partial index `products(discount_percent) where discount_percent > 0`
- Chronological sorting: `orders(order_status)`, `orders(created_at desc)`, `bookings(created_at desc)`, `messages(created_at desc)`
