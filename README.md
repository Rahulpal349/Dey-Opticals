# Dey Opticals

Modern full-stack e-commerce storefront and admin management platform for **Dey Opticals**, built with Next.js 14 (App Router), TypeScript, Tailwind CSS, Zustand, Supabase (Postgres + Auth + RLS), and Razorpay.

## Key Features
- **Mobile-First Liquid Glass Storefront (`apps/storefront`)**:
  - Compact frosted-glass header with instant search overlay, wishlist, cart, and account status.
  - Fixed 4-tab floating bottom navigation (`HOME`, `COLLECTION`, `SIGN IN` / `Account`, `MORE` glass bottom sheet) on mobile, preserving the full footer on desktop.
  - Swipeable promotional hero banner carousel, horizontally scrollable categories & frame shapes, 2-column mobile product cards with Quick View modal/sheet, swipeable product detail image gallery, color selection, and Buy Now checkout.
  - Supabase Auth (`@supabase/ssr`) with signup, login, forgot/reset password, PKCE auth callback, saved addresses, order history, and order tracking.
  - Server-side order pricing & stock validation integrated with Razorpay Checkout and HMAC-verified webhooks.
- **Role-Protected Admin Dashboard (`apps/admin`)**:
  - Supabase Auth session + `app_metadata.role === 'admin'` enforcement in middleware and every API route.
  - Dashboard KPIs and 30-day order chart (`chart.js`), product CRUD, order status management, Home Eye Test bookings management, customer contact messages, and customer directory.
- **Shared Package (`packages/shared`)**:
  - Shared TypeScript row/DTO definitions, row-to-DTO mappers, server-side order pricing engine, bounded rate limiter, and Supabase admin client helper.

## Tech Stack
- **Framework**: Next.js 14.2.35 (App Router, React 18, TypeScript 5)
- **Database & Auth**: Supabase Postgres + Supabase Auth (`@supabase/supabase-js`, `@supabase/ssr`)
- **Payments**: Razorpay (`razorpay`)
- **Styling & UI**: Tailwind CSS 3, Lucide React, `react-hot-toast`, Chart.js
- **Validation & Monitoring**: Zod, `@sentry/nextjs`
- **Testing**: Vitest, Playwright

## Quick Start
```bash
# 1. Install dependencies across all workspaces
npm install

# 2. Configure environment files (see ENVIRONMENT_SETUP.md)
#    Create apps/storefront/.env.local and apps/admin/.env.local

# 3. Apply database schema in Supabase SQL Editor
#    Run supabase/schema.sql

# 4. (Optional) Seed sample products & initial admin account
npm run seed --workspace=apps/storefront
npm run seed:admin --workspace=apps/storefront

# 5. Start development servers
npm run dev:storefront   # http://localhost:3000 (or pass -- -p 3002)
npm run dev:admin        # http://localhost:3001
```

## Available Root Scripts
- `npm run dev:storefront` — Starts Storefront dev server (`next dev`)
- `npm run dev:admin` — Starts Admin dev server (`next dev -p 3001`)
- `npm run build` — Runs production builds for both Storefront and Admin
- `npm run lint` — Runs ESLint across both apps
- `npm test` — Runs automated Vitest unit, validation, pricing, security, and link integrity tests

## Further Documentation
- [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md)
- [ENVIRONMENT_SETUP.md](./ENVIRONMENT_SETUP.md)
- [DATABASE_DOCUMENTATION.md](./DATABASE_DOCUMENTATION.md)
- [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)
- [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md)
