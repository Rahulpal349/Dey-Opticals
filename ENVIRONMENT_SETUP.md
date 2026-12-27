# Environment Setup

Create gitignored `.env.local` files inside **`apps/storefront/.env.local`** and **`apps/admin/.env.local`**. Never commit real secret keys to source control.

## Storefront (`apps/storefront/.env.local`)

| Variable | Required | Exposure | Description |
| :--- | :---: | :---: | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Public (Browser + Server) | Your Supabase Project URL (`https://<project-ref>.supabase.co`). |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes | Public (Browser + Server) | Supabase Publishable API key (`sb_publishable_...`) used with `@supabase/ssr` and RLS. |
| `SUPABASE_SECRET_KEY` | Yes | Server-only | Supabase Secret API key (`sb_secret_...`) used strictly in server Route Handlers & seed scripts; bypasses RLS. |
| `NEXT_PUBLIC_RAZORPAY_KEY_ID` | Checkout | Public (Browser) | Razorpay public Key ID for initializing the Checkout modal. |
| `RAZORPAY_KEY_ID` | Checkout | Server-only | Razorpay Key ID used on the server to create and fetch orders. |
| `RAZORPAY_KEY_SECRET` | Checkout | Server-only | Razorpay Key Secret used for HMAC payment signature verification. |
| `RAZORPAY_WEBHOOK_SECRET` | Webhooks | Server-only | Razorpay webhook signing secret for `/api/webhooks/razorpay`. |
| `NEXT_PUBLIC_SITE_URL` | Production | Public | Canonical site origin (defaults to `https://deyopticals.com`) for metadata, `robots.txt`, and `sitemap.xml`. |
| `NEXT_PUBLIC_SENTRY_DSN` | Optional | Public | Sentry DSN for client/server/edge error monitoring. |

## Admin Panel (`apps/admin/.env.local`)

| Variable | Required | Exposure | Description |
| :--- | :---: | :---: | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Public (Browser + Server) | Your Supabase Project URL. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes | Public (Browser + Server) | Supabase Publishable API key (`sb_publishable_...`) for Admin Auth session validation. |
| `SUPABASE_SECRET_KEY` | Yes | Server-only | Supabase Secret API key (`sb_secret_...`) used strictly after server `requireAdmin()` verification. |
| `NEXT_PUBLIC_STOREFRONT_URL` | Optional | Public | Storefront base URL opened from the Admin sidebar `"View Store"` link (defaults to `http://localhost:3000`). |
| `NEXT_PUBLIC_SENTRY_DSN` | Optional | Public | Sentry DSN for error monitoring. |

## Seeding Scripts (`apps/storefront/scripts/`)
- `seed-admin.ts` optionally reads `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env.local` (if omitted, defaults are used for initial development setup — change the password immediately in production).
