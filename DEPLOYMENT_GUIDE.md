# Deployment Guide

## 1. Provision Supabase Database & Auth
1. Open your Supabase Dashboard → **SQL Editor** and execute [`supabase/schema.sql`](./supabase/schema.sql).
2. In **Authentication → URL Configuration**:
   - Set **Site URL** to your production Storefront URL (e.g. `https://deyopticals.com`).
   - Add Redirect URLs:
     - `https://deyopticals.com/auth/callback`
     - `https://deyopticals.com/auth/callback?next=/reset-password`
3. Seed initial catalog & create an admin user (set custom `ADMIN_EMAIL` / `ADMIN_PASSWORD` env vars in production):
   ```bash
   npm run seed --workspace=apps/storefront
   ADMIN_EMAIL=you@yourdomain.com ADMIN_PASSWORD=StrongPassword! npm run seed:admin --workspace=apps/storefront
   ```

## 2. Configure Razorpay Webhooks
1. In your Razorpay Dashboard → **Settings → Webhooks**, add:
   - URL: `https://deyopticals.com/api/webhooks/razorpay`
   - Events: `payment.captured`, `payment.failed`, `refund.processed`
2. Store the webhook secret in `RAZORPAY_WEBHOOK_SECRET`.

## 3. Deploy to Vercel (Monorepo Setup)
A root [`vercel.json`](./vercel.json) is configured to build and serve the Storefront (`apps/storefront`) automatically when deploying from the repository root (`npm run build --workspace=apps/storefront`, output directory `apps/storefront/.next`).

For deploying **both** `apps/storefront` and `apps/admin` as separate Vercel projects connected to the same Git repository:

1. **Storefront Project**:
   - Root Directory: `.` (uses root `vercel.json`) **or** `apps/storefront`
   - Install Command: `npm install`
   - Build Command: `npm run build --workspace=apps/storefront` (or `npm run build` when Root Directory is `apps/storefront`)
   - Environment Variables: configure all variables listed in [`ENVIRONMENT_SETUP.md`](./ENVIRONMENT_SETUP.md#storefront-appsstorefrontenvlocal), including `NEXT_PUBLIC_SITE_URL`.

2. **Admin Project** (e.g., `admin.deyopticals.com`):
   - Root Directory: `apps/admin`
   - Build Command: `npm run build`
   - Environment Variables: configure all variables listed in [`ENVIRONMENT_SETUP.md`](./ENVIRONMENT_SETUP.md#admin-panel-appsadminenvlocal), including `NEXT_PUBLIC_STOREFRONT_URL`.

## 4. Pre-Deployment Verification Checklist
```bash
# Typecheck both apps
npx tsc -p apps/storefront/tsconfig.json --noEmit
npx tsc -p apps/admin/tsconfig.json --noEmit

# Lint both apps
npm run lint

# Run automated test suite
npm test

# Verify production builds
npm run build
```
