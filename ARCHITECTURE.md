# VELORA Architecture

This document describes the system design, boundaries and engineering decisions behind
VELORA. It is updated at every development stage.

## 1. High-level overview

```text
Browser
  │
  ├── React Server Components  ──► Server Services ──► Prisma ──► PostgreSQL
  │                                      │
  ├── Server Actions / Route Handlers ───┤
  │                                      ├── Razorpay (payments, webhooks)
  │                                      ├── Cloudinary (media)
  │                                      ├── Resend (transactional email)
  │                                      └── OpenAI-compatible API (assistant)
  │
  └── Client Components (cart UI, filters, assistant, admin charts)
```

- **Rendering:** Server Components by default. Client Components only where interactivity
  or browser APIs are required.
- **Mutations:** Server Actions for form-driven flows; Route Handlers for webhooks,
  third-party callbacks, and public/versioned APIs.
- **Business logic:** lives in `src/server/services`, never in components or route files.
- **Validation:** every external input is parsed by a Zod schema at the boundary.

## 2. Layer responsibilities

| Layer | Location | Responsibility |
| --- | --- | --- |
| Presentation | `src/app`, `src/components` | Layout, accessibility, interaction, optimistic UI |
| API boundary | `src/app/api`, `actions` | HTTP semantics, auth checks, rate limits, schema validation |
| Domain services | `src/server/services` | Business rules, transactions, orchestration |
| Data access | `src/server/repositories`, `src/lib/db.ts` | Prisma queries and persistence |
| Infrastructure | `src/lib` | Env, auth, payments, email, storage, AI, logging |
| Contracts | `src/schemas`, `src/types` | Zod schemas and shared types |

## 3. Key engineering decisions

### Money and inventory integrity
- Prices are stored in **minor units (paise)** as integers to avoid floating-point drift.
- Order creation and stock deduction run inside a single Prisma `$transaction`.
- Variant stock is decremented with a conditional update so concurrent checkouts cannot
  oversell. A failed condition rolls back the transaction.
- Order items snapshot product name, variant, and unit price at purchase time.

### Payments
- The browser only receives a Razorpay order id and public key.
- Payment success is **never** trusted from the client.
- The server verifies the Razorpay signature (`HMAC SHA256`) and webhook signature before
  marking an order paid. Order transitions are idempotent.
- Cash on delivery creates an order only after explicit server-side confirmation.

### Authentication and authorization
- Auth.js v5 session strategy with Prisma adapter.
- Passwords hashed with bcrypt; never logged or returned.
- Role checks are enforced in the data-access layer for every admin mutation, not only in
  the UI.
- Rate limiting on auth, assistant, checkout, and review endpoints.

### External services
Every provider is wrapped in an adapter with a `mock` fallback:

| Provider | Adapter | Mock behaviour |
| --- | --- | --- |
| Razorpay | `src/server/services/payments.ts` | Deterministic mock order + local payment confirmation |
| OpenAI | `src/server/services/assistant.ts` | Rule-based catalogue recommendations |

Cloudinary and Resend modes are reserved for future media/email integrations. In mock mode
all media uses allow-listed remote URLs and notifications are persisted in-app.

This keeps development and CI deterministic while preserving production code paths.

### Caching and performance
- Static content and product catalogues use server-side caching and revalidation.
- User-specific data is dynamic and never shared across sessions.
- Images use `next/image` with AVIF/WebP and remote allow-listing.
- Lists use pagination; long pages use skeletons and Suspense boundaries.

## 4. Security checklist

- [x] Secrets server-only; `.env` git-ignored
- [x] Strict TypeScript and Zod boundary validation
- [ ] Auth.js credentials + session hardening (Stage 4)
- [ ] RBAC guards on admin server actions (Stage 4)
- [ ] Rate limiting (Stage 4)
- [ ] CSRF-safe server actions and origin checks (Stage 4)
- [ ] Payment signature + webhook verification (Stage 7)
- [ ] Secure upload validation (type, size, auth) (Stage 9)
- [ ] Security headers and CSP (Stage 11)

## 5. Folder conventions

```text
src/app/(store)        Customer-facing routes
src/app/(auth)         Login, registration, password reset
src/app/admin          Protected admin dashboard
src/app/api            Route handlers (webhooks, public API)
src/components/ui      shadcn/ui primitives (generated)
src/components/<domain> Feature components (product, cart, checkout, admin)
src/server/services    Domain logic
src/schemas            Zod contracts
tests/unit             Vitest + React Testing Library
tests/e2e              Playwright journeys
```

Route groups share layouts without affecting URLs. Admin routes have their own layout and
navigation shell.

## 6. Stage log

| Stage | Delivered | Verification |
| --- | --- | --- |
| 1 | Next.js 16 scaffold, design tokens, brand identity, folder architecture, Postgres, test/tooling config | `pnpm lint`, `pnpm typecheck`, `pnpm build` |
| 2 | Design system, shared components, responsive storefront shell | HTTP smoke tests |
| 3 | Prisma schema, migration, rich seed (20 products, coupons, orders) | `pnpm db:seed` |
| 4 | Auth.js credentials, RBAC guards, registration, rate limiting | Login/RBAC smoke tests |
| 5 | Catalogue search/filter, PDP, variants, reviews, search API | Route smoke tests |
| 6 | Zustand cart/wishlist/compare/recent stores and UI | Unit tests + smoke tests |
| 7 | Server-repriced checkout, COD + Razorpay/mock flow, order cancel/return | E2E curl flows |
| 8 | Account dashboard: orders, addresses, loyalty, notifications, settings | Account route smoke tests |
| 9 | Admin overview, orders, products, catalog, customers, coupons, returns | Admin route + API smoke tests |
| 10 | Aria assistant, flash sale, bundles, loyalty tiers | Assistant API smoke tests |
| 11 | Vitest unit coverage for pricing, loyalty, status, cart | `pnpm test` |
