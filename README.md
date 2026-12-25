# Aswan University Events

Arabic-first, RTL events platform for Aswan University. The public site lists
published events and faculties; staff sign in to create events and move them
through review. Live at https://aswan-university-events.vercel.app/

## Stack

- Next.js 16.4.5 (App Router, Cache Components) and React 19.3.1
- TypeScript, Tailwind CSS 3.4 (`tailwind.config.js`, theme tokens in
  `app/globals.css`), lucide-react icons
- Prisma 5.22 with PostgreSQL; NextAuth 5.0.0-beta.32 (credentials)
- Zod validation, react-hook-form, Zustand, Cloudinary cover uploads
- Jest 29 with ts-jest; ESLint 9 with eslint-config-next 16.4.5
- pnpm 11.23.0 (`pnpm-lock.yaml`), Node 22 in CI

## Layout

- `app/` — routes at the repo root: `app/(public)/` (home, events, event
  detail, faculties, assistant), `app/admin/` (login and the protected admin
  area), `app/api/` (public and admin route handlers), `app/api-docs/`
  (Swagger UI), plus root layout, error boundaries, robots and sitemap.
- `src/features/` — UI features (public chrome, admin, auth, events,
  faculties, loading skeletons, assistant).
- `src/server/` — server-only code: auth/actor, event queries, admin loaders,
  HTTP error handling, uploads, OpenAPI spec.
- `src/lib/` — shared helpers (dates in Africa/Cairo, env validation,
  validation schemas, logger, Prisma client).
- `src/store/` — Zustand stores.
- `prisma/` — `schema.prisma`, migrations, and `seed.mjs` (also
  `seed-demo-events.mjs`).
- `tests/` — Jest suites; they use fixtures/mocks, never a live database.

## Roles and workflow

Two roles (`Role` enum in `prisma/schema.prisma`):

- `PLATFORM_ADMIN` — platform administrator; reviews submitted events and
  creates and edits events for any faculty
- `FACULTY_OFFICER` — faculty officer, tied to one faculty; creates and edits
  that faculty's events

Event status flow: a faculty officer creates a `DRAFT`, submits it
(`PENDING`), and a reviewer approves it (`PUBLISHED`, visible on the public
site) or rejects it (`REJECTED`, back to the faculty officer to fix and
resubmit). Only `PUBLISHED` events are public.

## Local setup

```bash
pnpm install --frozen-lockfile
cp .env.example .env.local   # fill in the values below
pnpm exec prisma generate
pnpm exec prisma migrate dev
pnpm prisma:seed             # optional demo data
pnpm dev
```

## Environment variables

See `.env.example` for placeholders. The app reads:

- `DB_URL` — database connection, required at runtime
- `DIRECT_URL` — direct database connection, required for build/migrate
- `NEXTAUTH_SECRET` (or its `AUTH_SECRET` alias) — auth secret
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` —
  optional cover uploads; set all three or none
- `COVER_RECEIPT_SECRET` — signs cover upload receipts
- `SITE_URL` — optional canonical origin for metadata/sitemap/robots

Seed-only variables (`DEMO_*_PASSWORD`) are documented in `.env.example` and
are not read by the running app.

## Scripts

| Script | What it does |
| --- | --- |
| `pnpm dev` | Next.js dev server |
| `pnpm build` | Production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | ESLint over the repo |
| `pnpm test` / `pnpm test:watch` | Jest suites |
| `pnpm prisma:generate` | Generate the Prisma client |
| `pnpm prisma:migrate` | `prisma migrate dev` |
| `pnpm prisma:seed` / `pnpm db:seed` | Run `prisma/seed.mjs` |

Prettier is available as a devDependency for formatting
(`pnpm exec prettier --write .`); no script wraps it.

## CI

`.github/workflows/ci.yml` runs on Node 22: frozen install, Prisma generate,
build, `tsc --noEmit`, Jest, and blocking lint.
