# API Documentation

## Storefront API (`apps/storefront`)

### Authentication (`/api/auth/*` & `/auth/callback`)
- `POST /api/auth/signup` — Registers a customer via `supabase.auth.signUp` (rate-limited, Zod-validated). Returns `needsEmailConfirmation` if email verification is active.
- `POST /api/auth/login` — Signs in via `supabase.auth.signInWithPassword` and sets Supabase SSR session cookies (rate-limited).
- `POST /api/auth/logout` — Signs out and clears session cookies.
- `POST /api/auth/forgot-password` — Sends a Supabase Auth password recovery email redirecting to `/auth/callback?next=/reset-password` (rate-limited, generic success response).
- `GET /api/auth/me` — Returns `{ authenticated, user }` with profile and saved addresses for the signed-in user (`401` if unauthenticated).
- `PUT /api/auth/me` — Updates signed-in user's `name` and/or `phone` in `public.profiles`.
- `GET /auth/callback` — Exchanges PKCE `code` for a Supabase session and redirects safely to internal `next` path.

### Catalog & Health
- `GET /api/products` — Paginated product listing supporting `category`, `shape`, `offer=true`, `search`, `sort` (`newest` | `price_asc` | `price_desc`), `page`, and `limit`.
- `GET /api/products/[slug]` — Returns single product details and up to 4 related products in the same category.
- `GET /api/health` — Verifies Supabase connectivity and returns latency (`200` healthy / `503` unhealthy).

### Customer Orders, Addresses & Checkout
- `GET /api/addresses` | `POST /api/addresses` | `DELETE /api/addresses?id=...` — Authenticated CRUD for customer saved addresses (enforced by Auth + RLS).
- `GET /api/orders` — Lists orders and line items for the authenticated user (`401` if unauthenticated).
- `GET /api/orders/[orderId]` — Returns details for a specific order owned by the authenticated user.
- `POST /api/create-order` — Authenticated endpoint (`401` if not signed in). Accepts `{ items: [{ productId, quantity }] }`, validates stock and computes authoritative `subtotal`, `shipping`, and `total` strictly from DB prices before creating a Razorpay order.
- `POST /api/verify-payment` — Verifies Razorpay HMAC signature (`timingSafeEqual`), enforces idempotency by `razorpay_order_id`, re-validates authoritative totals & Razorpay order amount, inserts `orders` + `order_items`, and decrements `products.stock_count`.
- `POST /api/webhooks/razorpay` — Verifies `x-razorpay-signature` (`timingSafeEqual`) and handles `payment.captured`, `payment.failed`, and `refund.processed` events idempotently.

### Public Forms
- `POST /api/bookings` — Validates and records a Home Eye Test appointment (`rateLimit`: 3/min).
- `POST /api/messages` — Validates and records a Contact Us inquiry (`rateLimit`: 3/min).
- `POST /api/newsletter` — Validates and stores email subscriptions in `newsletter_subscribers` (`rateLimit`: 5/min).

---

## Admin API (`apps/admin`)

All endpoints below (except `/api/auth/login` and `/api/auth/logout`) require an active Supabase session **and** `user.app_metadata.role === 'admin'` via both Edge Middleware and server-side `requireAdmin()`.

- `POST /api/auth/login` — Signs in and rejects non-admin users (`403`).
- `POST /api/auth/logout` — Clears admin session cookies.
- `GET /api/auth/me` — Returns authenticated admin user metadata.
- `GET /api/stats` — Returns revenue, total orders, total products, pending orders count, and 30-day daily order counts.
- `GET /api/products` | `POST /api/products` — Lists/searches all products or creates a validated product (computes `discount_percent`).
- `PUT /api/products/[id]` | `DELETE /api/products/[id]` — Updates or deletes a product by ID.
- `GET /api/orders` — Lists all orders with nested `order_items`.
- `PUT /api/orders/[id]` — Updates `order_status` (`pending`, `confirmed`, `shipped`, `delivered`, `cancelled`).
- `GET /api/bookings` | `PUT /api/bookings` — Lists Home Eye Test bookings and updates `status`.
- `GET /api/messages` | `PUT /api/messages` — Lists customer messages and toggles `isRead`.
- `GET /api/customers` — Lists registered profiles with aggregated order count and total spend.
