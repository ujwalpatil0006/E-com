# VELORA

> **Wear the future.** A premium fashion-meets-technology e-commerce platform.

VELORA is a production-style, full-stack marketplace built to demonstrate modern frontend
engineering, secure backend architecture, real payment flows, inventory integrity, and a
premium shopping experience. It is not a tutorial store: every visible control is wired to
working behaviour, and external services degrade gracefully in mock mode.

![Status](https://img.shields.io/badge/status-in%20development-6658F5)
![Next.js](https://img.shields.io/badge/Next.js-16-10172A)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1)

---

## Project status

| Stage | Scope | Status |
| --- | --- | --- |
| 1 | Architecture, design tokens, local database | Complete |
| 2 | Design system and responsive storefront | Complete |
| 3 | Database schema, migrations, seed data | Complete |
| 4 | Authentication, authorization, rate limiting | Complete |
| 5 | Product catalogue, search and PDP | Complete |
| 6 | Cart, wishlist and comparison | Complete |
| 7 | Checkout, Razorpay and webhooks | Complete (mock mode by default) |
| 8 | Customer dashboard and order tracking | Complete |
| 9 | Admin dashboard and analytics | Complete |
| 10 | AI assistant, flash sales, loyalty, bundles | Complete |
| 11 | Testing, accessibility and performance | In progress |
| 12 | Deployment and final documentation | In progress |

## Stack

- **Framework:** Next.js 16 (App Router, Turbopack, React 19)
- **Language:** TypeScript (strict)
- **UI:** Tailwind CSS v4, shadcn/ui (Base UI), Framer Motion, Lucide
- **Data:** PostgreSQL 16, Prisma ORM
- **Auth:** Auth.js v5 with Prisma adapter
- **Validation:** Zod
- **Payments:** Razorpay (test mode, server-side signature verification)
- **Media:** Cloudinary
- **Email:** Resend
- **AI:** OpenAI-compatible chat completions via secure server routes
- **Testing:** Vitest, React Testing Library, Playwright

## Getting started

### 1. Requirements

- Node.js **24 LTS** (see `.nvmrc`)
- pnpm 11+
- PostgreSQL 16 **or** Docker Desktop

### 2. Install

```bash
git clone <repository-url> velora
cd velora
nvm use
pnpm install
cp .env.example .env
```

Generate a real auth secret and update `.env`:

```bash
openssl rand -base64 32
```

### 3. Database

Using Docker (recommended, port `5433`):

```bash
pnpm db:up
# DATABASE_URL="postgresql://velora:velora@localhost:5433/velora?schema=public"
```

Using a local PostgreSQL instance (port `5432`):

```bash
createdb velora
# DATABASE_URL="postgresql://YOUR_MAC_USER@localhost:5432/velora?schema=public"
```

Then run migrations and seed data:

```bash
pnpm db:migrate
pnpm db:seed
```

### 4. Run

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
| --- | --- |
| `pnpm dev` | Start the development server |
| `pnpm build` | Production build |
| `pnpm start` | Start the production server |
| `pnpm lint` | ESLint |
| `pnpm typecheck` | TypeScript check |
| `pnpm format` | Format with Prettier |
| `pnpm test` | Unit/component tests (Vitest) |
| `pnpm test:e2e` | End-to-end tests (Playwright) |
| `pnpm db:up` / `db:down` | Start/stop local Postgres via Docker |
| `pnpm db:migrate` / `db:push` | Apply Prisma schema |
| `pnpm db:seed` | Seed realistic sample data |
| `pnpm db:studio` | Open Prisma Studio |

Playwright browsers must be installed once:

```bash
pnpm exec playwright install
```

## Folder structure

```text
src/
├── app/               # Routes, layouts, route handlers (App Router)
├── components/        # Feature and UI components
├── config/            # Brand, navigation and app configuration
├── hooks/             # Reusable client hooks
├── lib/               # Infrastructure: env, db, auth, payments, email, AI
├── schemas/           # Zod validation schemas
├── server/            # Services and repositories (business logic)
├── styles/            # Shared styling assets
└── types/             # Shared TypeScript types
prisma/                # Schema, migrations and seed
tests/                 # Unit and end-to-end tests
docs/                  # Architecture, API and database documentation
```

## Integration modes

External providers are wrapped in server-side adapters. Each service has a mode:

```env
PAYMENTS_MODE=mock   # mock | test | live
EMAIL_MODE=mock      # mock | live
STORAGE_MODE=mock    # mock | live
AI_MODE=mock         # mock | live
```

In `mock` mode the application remains fully usable without credentials. Live credentials
are never exposed to the browser, and payment success is always verified server-side.

## Documentation

- [Architecture](ARCHITECTURE.md)
- [Database design](docs/DATABASE.md)
- [API reference](docs/API.md)

## Demo accounts

Seeded by `pnpm db:seed`:

| Role | Email | Password |
| --- | --- | --- |
| Customer | `customer@velora.shop` | `Velora@123` |
| Admin | `admin@velora.shop` | `Velora@123` |

## License

Private project. All rights reserved.
