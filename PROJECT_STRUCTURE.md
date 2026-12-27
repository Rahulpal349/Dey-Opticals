# Project Structure

Dey Opticals is organized as an npm workspaces monorepo with two Next.js 14 applications (`apps/storefront`, `apps/admin`), one shared library (`packages/shared`), Supabase SQL schema (`supabase/`), and automated tests (`tests/`).

```text
Dey-Opticals/
├── .github/workflows/ci.yml           # CI workflow (lint & build checks)
├── package.json                       # Workspace root scripts & Vitest devDependency
├── vitest.config.ts                   # Vitest unit/security/link test configuration
├── supabase/
│   └── schema.sql                     # Full Postgres schema, triggers, indexes, RLS & grants
├── tests/                             # Automated Vitest suite (pricing, validations, security, links)
├── packages/shared/
│   ├── index.ts                       # Public re-exports
│   └── src/
│       ├── lib/
│       │   ├── mappers.ts             # snake_case DB rows -> camelCase DTOs
│       │   ├── pricing.ts             # Server-side cart/shipping/total & stock validator
│       │   ├── rateLimit.ts           # Bounded in-memory sliding-window rate limiter
│       │   └── supabase.ts            # Shared Supabase URL/key getters & admin client
│       └── types/database.ts          # Shared Postgres Row & Frontend DTO TypeScript types
├── apps/storefront/                   # Customer storefront (default port 3000)
│   ├── next.config.mjs                # Security headers, CSP, image domains & Sentry config
│   ├── playwright.config.ts           # E2E Playwright configuration
│   ├── scripts/
│   │   ├── seed.ts                    # Sample optical catalog seeder
│   │   └── seed-admin.ts              # Admin account seeder in Supabase Auth
│   ├── tests/smoke.spec.ts            # Playwright smoke tests
│   └── src/
│       ├── middleware.ts              # Supabase session refresh + customer/admin route guards
│       ├── lib/
│       │   ├── supabase/              # Browser, SSR server, public, admin & middleware clients
│       │   ├── rateLimit.ts           # Re-export of bounded rate limiter
│       │   └── validations.ts         # Storefront Zod validation schemas
│       ├── store/useStore.ts          # Persisted Zustand store (cart, wishlist, user profile)
│       ├── components/
│       │   ├── home/                  # HomeSearchBar, HomeHeroCarousel, NewsletterForm
│       │   ├── layout/                # Header, MobileBottomNav, Footer, TrustBadges, PolicyLayout
│       │   └── ui/                    # ProductCard (+ Quick View), Button, Badge, Card, PriceTag, CookieConsent, WhatsAppButton
│       └── app/
│           ├── page.tsx               # Mobile-first 11-section Homepage + Optician JSON-LD
│           ├── products/              # Catalog page, loading skeleton, [slug] detail + Product JSON-LD
│           ├── cart/, checkout/       # Shopping cart & multi-step Razorpay checkout
│           ├── orders/                # Order history & live order tracker
│           ├── order-confirmation/    # Confirmation & GST invoice summary download
│           ├── login/, signup/, forgot-password/, reset-password/, auth/callback/
│           ├── profile/, wishlist/    # Customer profile, saved addresses & wishlist
│           ├── home-eye-test/, contact/, about/, faq/
│           ├── privacy-policy/, return-policy/, shipping-policy/, terms/
│           ├── robots.ts, sitemap.ts, not-found.tsx, global-error.tsx
│           └── api/                   # REST Route Handlers (auth, products, orders, payments, bookings, messages, addresses, newsletter, health)
└── apps/admin/                        # Admin dashboard (default port 3001)
    ├── next.config.mjs                # Admin security headers, CSP & Sentry config
    └── src/
        ├── middleware.ts              # Enforces admin session (`app_metadata.role === 'admin'`)
        ├── lib/
        │   ├── auth.ts                # Server-side `requireAdmin()` guard for every API route
        │   ├── supabase/              # Browser, SSR server, admin & middleware clients
        │   └── validations.ts         # Admin Zod validation schemas
        ├── components/ui/Button.tsx
        └── app/
            ├── login/page.tsx         # Admin sign-in page
            ├── (dashboard)/           # Protected layout + dashboard, products, orders, bookings, messages, customers
            └── api/                   # Role-gated Admin APIs (auth, products, orders, bookings, messages, customers, stats)
```
