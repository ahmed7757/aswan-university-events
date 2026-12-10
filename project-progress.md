# Project Progress — Aswan University Events Platform

**Review date:** 2026-11-24
**Branch:** `master` (7 commits, 44 tracked files)
**Reviewed against:** `docs/` (PRD, PROJECT_BRIEF, ARCHITECTURE, DATABASE_SCHEMA, API_SPEC, USER_FLOWS, Design, TASKS, OPEN_QUESTIONS, AGENT_RULES), `design/` (10 screens + 10 exported HTML files), and `README.md`
**Overall MVP completion (estimate): ~38%**

> This document reflects what was **verified in the working tree and against the live database**, not what the README claims. Verification included running typecheck, lint, build and tests, starting dev and production servers, exercising the auth and admin APIs, creating one temporary draft event to test draft privacy, and then deleting it. No product code was modified by this review.

---

## 1. Executive summary

The project has a solid foundation: a Next.js 16 App Router skeleton, an Arabic RTL design system wired to the "Nilotic Editorial" tokens, a Prisma schema covering the required entities, a seeded database, and a first pass of the public and admin screens. The visual direction matches the design exports and the Arabic copy is present throughout.

However, the application is **not demo-ready**. The critical user journey — *log in → create an event → publish it → see it publicly* — cannot be completed today:

- Login works only under `next dev`; a production build (`next start`) fails every auth request with `UntrustedHost`.
- Logout is broken (`MissingCSRF`) and the session survives.
- Creating an event from the UI always fails (multipart body sent to a JSON-only API, and hardcoded slug values used where database IDs are required).
- Editing, publishing, unpublishing and deleting have no API routes at all.
- The admin shell links to `/admin` and `/admin/events`, both of which return **404**.
- The public events API **returns draft events**, violating the product's hardest rule.
- The public homepage still renders three hardcoded mock events dated November 2025 (now in the past).

Roughly: **public read path ≈ 50%**, **admin workflow ≈ 20%**, **images ≈ 0%**, **tests/QA ≈ 5%**, **deployment ≈ 0%**.

---

## 2. How this review was performed

| Activity | Detail |
|---|---|
| Documentation read | All 10 files in `docs/`, `README.md`, `design/nilotic_editorial/DESIGN.md`, plus the 10 design HTML exports |
| Source read | All 24 files under `src/`, all 15 files under `app/`, `prisma/schema.prisma`, both seed scripts, and every config file |
| Static checks | `tsc --noEmit`, ESLint, `next build`, Jest |
| Runtime checks | `next dev` on :3000 and `next start` on :3000 and :3100; route probes with `fetch`; cookie-based NextAuth login/logout |
| Database | Live Prisma Postgres from `.env`; row counts and admin session checks |
| Mutation testing | Created one temporary `DRAFT` event through the admin API to prove the public-API leak, then deleted it (cleanup confirmed) |

**Environment notes:** Node 24.19.0, pnpm 11 metadata in `package.json`, Windows/PowerShell (npm/npx shims are blocked by execution policy, so binaries were invoked through `node node_modules/...`).

---

## 3. Check results (verified)

| Check | Command | Result |
|---|---|---|
| TypeScript | `node node_modules/typescript/bin/tsc --noEmit` | ✅ **Pass**, 0 errors |
| ESLint | `node node_modules/eslint/bin/eslint.js .` | ❌ **Fail** — 4 errors, 36 warnings |
| Production build | `node node_modules/next/dist/bin/next build` | ⚠️ **Exit 0**, but logs a prerender error at `/api/admin/stats` and a React 18 deprecation warning |
| Tests | `node node_modules/jest/bin/jest.js` | ❌ **Fail** — 1 suite failed, 0 tests |
| Database | Prisma `count()` | ✅ **Live** — 18 faculties, 10 categories, 0 events, 1 admin |
| Login (`next dev`) | POST `/api/auth/callback/credentials` | ✅ 302 + valid JWT session |
| Login (`next start`) | Same request | ❌ 500 `UntrustedHost` |
| Logout | Form POST to `/api/auth/signout` | ❌ Redirects to `?error=MissingCSRF`, session still valid |
| Public draft privacy | Temporary draft + `GET /api/public/events` | ❌ Draft appears in the public listing |
| Create event (form path) | Multipart POST | ❌ 500 |
| Create event (JSON, real IDs) | JSON POST | ✅ 201 — but accepts a fake cover URL, no venue, no date-order validation |
| Admin API auth | Anonymous `GET /api/admin/events`, `/stats` | ✅ 401 |

### ESLint errors (blocking `npm run lint`)

| File | Rule |
|---|---|
| [`app/admin/dashboard/page.tsx`](app/admin/dashboard/page.tsx#L18-L19) | `fetchEvents` / `fetchStats` accessed before declaration (`react-hooks/immutability`) |
| [`app/admin/events/[id]/preview/page.tsx`](app/admin/events/[id]/preview/page.tsx#L18) | `any` type (`@typescript-eslint/no-explicit-any`) |
| [`app/admin/events/[id]/preview/page.tsx`](app/admin/events/[id]/preview/page.tsx#L29) | `setState` synchronously inside `useEffect` |

### Build warning detail

`next build` completes and generates all routes, but during static generation it logs:

```
Error fetching stats: ... During prerendering, `headers()` rejects when the prerender is complete ...
route: '/api/admin/stats', expression: '`headers()`', digest: 'HANGING_PROMISE_REJECTION'
```

This is caused by the experimental `cacheComponents` + `partialPrefetching` flags in [`next.config.ts`](next.config.ts#L5-L6) combined with `auth()` (which reads `headers()`) in the stats route. It does not fail the build today, but it is a real race and will fail once those routes are exercised at build time. React 18 is also deprecated in Next.js 16.

---

## 4. Technology actually installed vs. README claims

| Area | README says | Actually installed / used | Verdict |
|---|---|---|---|
| Framework | Next.js 16.4.4 App Router | Next.js 16.4.4, Turbopack builds | ✅ |
| React | — | React **18.3.1** (Next 16 wants 19; deprecation warning) | ⚠️ |
| Language | TypeScript | TypeScript 5, `strict: true` | ✅ |
| Styling | Tailwind CSS **4** | Tailwind CSS **3.4.19** (`@tailwind base` directives) | ⚠️ README wrong |
| Database | PostgreSQL + Prisma 5 | Prisma 5.22.0, hosted Prisma Postgres (`DB_URL`) | ✅ |
| Auth | NextAuth v5 + Prisma adapter | `next-auth@5.0.0-beta.32`, `@auth/prisma-adapter`, JWT strategy | ⚠️ adapter models missing from schema |
| State | Zustand | Zustand 5, but auth store is never hydrated | ⚠️ |
| Forms | Zod | Zod 3 + react-hook-form + `@hookform/resolvers` | ✅ |
| Images | Cloudinary secure upload | `cloudinary` package installed, **zero usage in `src/`** | ❌ |
| i18n | next-intl (Arabic-first) | `next-intl` installed, **not configured**; copy is hardcoded Arabic | ⚠️ unused dep |
| UI kit | Radix + Lucide + Framer Motion | All installed, **none used**; Heroicons + Material Symbols used instead | ⚠️ dependency bloat |
| Testing | Jest + React Testing Library | Jest installed, **RTL not installed**, no config, no tests | ❌ |
| Package manager | pnpm workspace | `pnpm-workspace.yaml` only holds `allowBuilds`; not a real workspace | ⚠️ |

---

## 5. Repository and database state

### Working tree
- 16 modified tracked files, 9 untracked paths (dashboard, events pages, stats route, `event-query.ts`, `next-utils.ts`, `seed.mjs`, `.claude/`).
- **`docs/` and `design/` are listed in [`.gitignore`](.gitignore#L43-L44)** and are therefore not versioned. The specification the project is built against is not in the repo.
- `prisma/seed.mjs` (untracked) is the script wired to `npm run db:seed`; `prisma/seed.ts` (tracked) is a near-duplicate that does not refresh the admin password.
- No `prisma/migrations/` directory — the schema was pushed with `db push`, so there is **no migration history** for production.

### Live database (verified)
| Table | Rows |
|---|---|
| Faculty | 18 |
| Category | 10 |
| Event | **0** |
| Admin | 1 (`admin@aswan-university.edu`, seeded, `lastLoginAt` still `null`) |

Seeded categories use **English names** (`Conference`, `Workshop`, …) even though the public UI is Arabic-only. Whether the 18 faculty names are the officially approved list is still unconfirmed (Phase 0 item).

---

## 6. Phase status against `docs/TASKS.md`

| Phase | Status | Est. | Verified evidence / gap |
|---|---|---|---|
| **0 — Decisions & assets** | 🟡 Partial | 60% | Most questions answered in README; logos in `public/`; live DB + Cloudinary account exist. Still unresolved: official faculty list, Arabic category names, online-URL public policy, deletion policy, hosting/domain, Cloudinary ownership, admin provisioning owner. |
| **1 — Foundation** | 🟢 Mostly done | 80% | App Router, TS strict, Tailwind tokens, Arabic fonts, `lang="ar" dir="rtl"`, global styles, `.env.example`. Gaps: experimental flags enabled, Tailwind 3 (docs imply 4), no shared public layout/header/footer component, `.env.example` leaks real secrets. |
| **2 — Database** | 🟡 Partial | 65% | Models + relations + indexes present. Missing: `Admin.name`, `Faculty/Category.isActive`, soft-delete field, Prisma enums for `status`/`format`, migrations, admin-provisioning script (only seed with `admin123`). Duplicate seed scripts. |
| **3 — Authentication** | 🔴 Broken | 45% | Credentials login works in dev only; production fails; logout fails; no server-side page protection; no `proxy.ts`; auth Zustand store never populated; `lastLoginAt` never updated; no rate limiting; adapter models absent. |
| **4 — Event backend** | 🟡 Partial | 40% | Public list/detail + admin list/create/stats exist. Missing: update, delete, publish, unpublish, dashboard endpoint, faculties/categories endpoints. Public list leaks drafts; no `scope` support; DTOs not used. |
| **5 — Images** | 🔴 Not started | 0% | No Cloudinary client, no signature route, no upload validation server-side, no public-ID persistence, no replacement/cleanup. The form only picks a local file and never uploads it. |
| **6 — Admin UI** | 🟡 Partial | 35% | Login, dashboard, create, edit, preview screens exist. Missing: `/admin` index, `/admin/events` management page; search/filters/delete are static; submit flows broken; duplicated form code. |
| **7 — Public UI** | 🟡 Partial | 45% | Homepage, listing, details render in Arabic RTL. Missing: real homepage data, working filters/scope, multi-day range formatting, SEO per page, 404 status for unknown slugs. Homepage uses mock data. |
| **8 — QA** | 🔴 Barely started | 5% | No tests; Jest misconfigured; lint fails; no accessibility/performance/security pass. |
| **9 — Deployment** | 🔴 Not started | 0% | No production env, no migrations, no backup/rollback plan, no domain/HTTPS. |

**Overall: ~38%.**

---

## 7. What works today (verified)

- `tsc --noEmit` is clean.
- `next build` compiles and produces all routes.
- Prisma connects to the hosted Postgres; schema matches the code; seed data exists.
- Arabic RTL shell, Nilotic palette, Cairo/IBM Plex fonts, and responsive breakpoints are in place.
- `GET /api/public/events` returns a paginated envelope (`events`, `pagination`) with faculty/category/images included.
- `GET /api/public/events/[slug]` returns published events.
- Admin APIs (`GET/POST /api/admin/events`, `GET /api/admin/stats`) require an authenticated session (401 anonymously).
- Credentials login works under `next dev` and yields a JWT session with `user.id`.
- Public listing, details, dashboard, create/edit/preview screens render without runtime errors in their initial (empty) state.

---

## 8. P0 — Blocking defects (must fix before any demo)

### P0-1. Draft events are exposed by the public API — **security/product violation**
`buildEventWhere` only applies a status filter when one is supplied ([`event-query.ts:32`](src/features/events/lib/event-query.ts#L32)); the public route passes no status ([`app/api/public/events/route.ts:12-L24`](app/api/public/events/route.ts#L12-L24)). It also forwards an arbitrary `status` query param, so `?status=DRAFT` works.

**Verified:** created a temporary draft, `GET /api/public/events` returned `totalCount: 1` including the draft ID. (Test row deleted afterwards.)

**Fix:** force `status: 'PUBLISHED'` in the public query; remove `status` from the public filter schema; return **404** (not 403) for drafts on `/api/public/events/[slug]`; add regression tests.

### P0-2. The admin create/edit flow cannot succeed
- Create page posts `multipart/form-data` ([`app/admin/events/create/page.tsx:79-L98`](app/admin/events/create/page.tsx#L79-L98)); the API calls `request.json()` ([`app/api/admin/events/route.ts:26`](app/api/admin/events/route.ts#L26)) → **500 verified**.
- Faculty/category `<option>` values are hardcoded **slugs** (`medicine`, `conference`) but Prisma `connect` needs **cuids** → **500 verified**.
- The cover image is never uploaded and `coverImageUrl` is required by the schema, so the request can never validate.
- Edit posts `PATCH /api/admin/events/:id`, which **does not exist** ([`app/api/admin/events/[id]`](app/api/admin/events) missing).

### P0-3. Half of the admin CRUD API is missing
Implemented: `GET`/`POST` list-create, `GET /api/admin/stats`.
Missing: `GET/PATCH/DELETE /api/admin/events/:id`, `POST .../publish`, `POST .../unpublish`, `GET /api/admin/dashboard`, `POST /api/admin/uploads/signature`.
The dashboard's delete button has no handler, so destructive actions cannot run at all.

### P0-4. Authentication fails in production and logout is broken
- `next start` + any `/api/auth/*` call → `UntrustedHost` 500, because `trustHost` is not set and `NEXTAUTH_URL` is fixed to `http://localhost:3000`.
- Logout is a plain HTML form POST ([`app/admin/layout.tsx:81-L88`](app/admin/layout.tsx#L81-L88)) with no CSRF token → `?error=MissingCSRF`, cookies not cleared, **session still valid (verified)**.
- `PrismaAdapter` is configured but `Account`, `Session`, and `VerificationToken` models do not exist; with JWT + credentials the adapter is unused. Either remove it or add the models.

### P0-5. Admin pages are unreachable
- `/admin` → **404** (no `app/admin/page.tsx`), yet login redirects there ([`LoginForm.tsx:40`](src/features/auth/ui/LoginForm.tsx#L40)).
- `/admin/events` → **404** (management page missing), yet the dashboard and header link to it.
- Only `/admin/dashboard` exists.

### P0-6. Admin pages never see the logged-in user
All admin screens read `useAuthStore().isAuthenticated`, but **nothing ever calls `setUser`/`setIsAuthenticated`** (verified by grep). The store stays `false`, so after login the dashboard shows the "please sign in" panel and create/edit/preview redirect back to login. The session lives in `useSession()` (layout) and the Zustand store, with no bridge between them.

### P0-7. Public reference-data endpoints are missing
`GET /api/public/faculties` and `GET /api/public/categories` → **404**. Forms use hardcoded lists, so real IDs can never reach the API.

### P0-8. Live secrets are stored in `.env.example`
[`.env.example`](.env.example#L2-L13) contains the **same working Prisma Postgres URL (with password) and Cloudinary API secret as `.env`** (verified by comparison; values not printed). The file is untracked and has never been committed, so git history is clean — but it is in the working tree and would leak with any zip/screenshot/share.

**Fix:** rotate the database password and Cloudinary API secret, replace `.env.example` with placeholders, and keep real values only in `.env`.

---

## 9. P1 — High-priority gaps

| # | Issue | Evidence |
|---|---|---|
| P1-1 | **No server-side page protection.** Every admin page is a client component; there is no `proxy.ts` (Next 16's replacement for `middleware.ts`) and no `auth()` + `redirect()` in a server layout. Anyone can fetch the admin HTML shell. | Route probe: `/admin/dashboard` → 200 for anonymous users |
| P1-2 | **Public detail endpoint leaks internal fields and returns 403 for drafts.** It returns the raw Prisma model (including `coverImagePublicId`, `createdByAdminId`, `updatedByAdminId`, `onlineUrl`). PRD says unpublished must 404 and meeting links must not be public until confirmed. | [`app/api/public/events/[slug]/route.ts:32-L44`](app/api/public/events/[slug]/route.ts#L32-L44) |
| P1-3 | **Admin create response serializes `passwordHash`.** `include: { createdByAdmin: true }` returns the full admin row in the 201 body. | [`app/api/admin/events/route.ts:53-L60`](app/api/admin/events/route.ts#L53-L60) |
| P1-4 | **Homepage is mock data and is stale.** Three events dated Nov 2025, `href="/events/1"` (ID, not slug), fabricated "registered/accredited" badges, hardcoded "3" notifications. Violates AGENT_RULES ("Do not use mock data as production data") and PRD ("No fabricated statistics"). | [`app/page.tsx:11-L75`](app/page.tsx#L11-L75) |
| P1-5 | **Listing filters/search/scope are decorative.** No `q`/`scope`/faculty/category wiring, no URL state, no "past/all" behavior. Pagination buttons show English labels, have broken active-state logic and ignore page size. | [`app/events/page.tsx:84-L212`](app/events/page.tsx#L84-L212) |
| P1-6 | **Validation gaps contradict the PRD.** No `endAt > startAt` refinement, no "venue required for in-person", no "cover required to publish", no "online events shouldn't require venue", URLs accept any string (schema `.url()` only where provided). A `PUBLISHED` event with a fake `example.com` image was accepted (verified 201). | [`schemas.ts:8-L34`](src/lib/validation/schemas.ts#L8-L34) |
| P1-7 | **No SEO.** Listing/details are client components, so no per-page `metadata`; unknown slug returns **200** HTML shell instead of 404; no sitemap/robots/JSON-LD/social images. | Route probe `/events/nope` → 200 |
| P1-8 | **Build/config smoke.** Experimental `cacheComponents` + `partialPrefetching` enabled against documentation guidance, causing the `/api/admin/stats` prerender rejection; React 18 deprecated. | [`next.config.ts:5-L6`](next.config.ts#L5-L6) + build log |
| P1-9 | **`lastLoginAt` is never written.** `updateAdminLastLogin` exists but is never called; DB value `null` after a successful login. | [`auth.service.ts:96`](src/features/auth/lib/auth.service.ts#L96) |
| P1-10 | **Zero automated tests.** `src/__tests__/setup.ts` is a DB helper, not a test, and Jest picks it up and crashes on ESM/TS. No `jest.config`, no `next/jest` transformer, no RTL dependency. | Jest output |
| P1-11 | **Deletion policy contradiction.** README says soft delete is implemented; schema has no `deletedAt` and `deleteEvent` hard-deletes. | [`events.service.ts:147-L151`](src/features/events/lib/events.service.ts#L147-L151) |
| P1-12 | **Unauthenticated mutating server actions.** `events.service.ts` is `"use server"` and exports `createEvent/updateEvent/deleteEvent/publishEvent` with no auth check. Not imported by a client today, but it is a live foot-gun. | [`events.service.ts:1`](src/features/events/lib/events.service.ts#L1) |

---

## 10. P2/P3 — Medium and polish

**P2**
- Two parallel `Event` types (`src/features/events/types/event.types.ts` vs ad-hoc interfaces in pages) and duplicated date/status helpers (`utils.ts`, `validation.utils.ts`, `EventCard`, page-local copies).
- `calculateEventDuration` returns wrong Arabic labels (hours reported as "أيام") and throws on string dates; the admin preview passes JSON strings into it → runtime crash when an event is actually loaded ([`app/admin/events/[id]/preview/page.tsx:166`](app/admin/events/[id]/preview/page.tsx#L166)).
- `<Image fill>` without a positioned parent in the `/events` grid → broken card layout ([`app/events/page.tsx:154-L161`](app/events/page.tsx#L154-L161)).
- Accessibility: unlabeled filter selects, icon-only view toggles without labels, delete without confirmation dialog, table headers without `scope`, no focus management.
- No `loading.tsx` / `error.tsx` / `not-found.tsx` route boundaries; ad-hoc spinners only.
- Mixed icon systems (Heroicons, Material Symbols, Lucide installed but unused).
- Homepage/listing/details fetch after mount → content flash, no SSR data, worse LCP.
- Duplicated ~90% create/edit form code; duplicated header markup between homepage and other pages.
- English API error messages inside an Arabic UI (`Failed to fetch events`, `Invalid filter parameters`).

**P3**
- `generateSlug` keeps Arabic characters and appends a timestamp; README promises transliterated slugs, and the timestamp makes URLs unstable/ugly.
- `URL.createObjectURL` previews are never revoked.
- `EventDetails.tsx` and `ProtectedRoute.tsx` are unused.
- Uploaded form shows "10MB" while no server-side size check exists.
- `package.json` declares `"packageManager": "pnpm@11.23.0"` (pnpm 11 is not a released major) and a jest script that cannot run.
- README is materially inaccurate (Tailwind 4, `src/app` tree, Jest + RTL, duplicated `pnpm-workspace.yaml` lines, "soft delete implemented").

---

## 11. Page and API inventory

### Pages

| Route | Exists | Verified status | Notes |
|---|---|---|---|
| `/` | ✅ | 200 | Mock data only; links by id |
| `/events` | ✅ | 200 | Client fetch; filters dead; broken image layout |
| `/events/[slug]` | ✅ | 200 (even for unknown slug) | Client fetch; no SSR/SEO/404 |
| `/admin/login` | ✅ | 200 | Works in dev only |
| `/admin` | ❌ | **404** | Login redirect target; missing |
| `/admin/dashboard` | ✅ | 200 shell | Auth-store gate blocks real users |
| `/admin/events` | ❌ | **404** | Management page missing |
| `/admin/events/create` | ✅ | 200 | Submit always fails |
| `/admin/events/[id]/edit` | ✅ | 200 | PATCH endpoint missing; data comes from store (empty on reload) |
| `/admin/events/[id]/preview` | ✅ | 200 | Data from store; duration crash likely |

### API

| Endpoint | Status | Notes |
|---|---|---|
| `GET /api/public/events` | ⚠️ | Leaks drafts; ignores `scope`; accepts `status` |
| `GET /api/public/events/[slug]` | ⚠️ | 403 for drafts; leaks internal fields/online URL |
| `GET /api/public/faculties` | ❌ 404 | Missing |
| `GET /api/public/categories` | ❌ 404 | Missing |
| `POST /api/admin/events` | ⚠️ | JSON only; leaks password hash; no date/venue rules |
| `GET /api/admin/events` | ✅ | Session-protected; returns `events` key (spec says `items`) |
| `GET /api/admin/stats` | ✅ | Session-protected; build-time prerender error |
| `GET/PATCH/DELETE /api/admin/events/[id]` | ❌ | Missing |
| `POST /api/admin/events/[id]/publish` `/unpublish` | ❌ | Missing |
| `GET /api/admin/dashboard` | ❌ | Missing |
| `POST /api/admin/uploads/signature` | ❌ | Missing |
| `/api/auth/[...nextauth]` | ⚠️ | Works in dev; 500 in production |

**Response-shape drift:** API returns `{ events, pagination }` while `docs/API_SPEC.md` specifies `{ items, pagination }`. Pick one before building integrations.

---

## 12. Data-model gaps

| Requirement (docs) | Schema | Status |
|---|---|---|
| `Admin.name` | absent | ❌ |
| `Faculty.isActive` / `Category.isActive` | absent | ❌ |
| `format` / `status` as enums | `String` + defaults | ⚠️ weak constraints |
| Soft delete/archive | no `deletedAt` | ❌ contradicts README |
| Event slug unique | ✅ | — |
| Indexes `(status,startAt)`, `(facultyId,startAt)`, `(categoryId,startAt)`, `updatedAt` | ✅ | — |
| `EventImage` gallery | ✅ | unused by UI/API |
| Adapter models (`Account`, `Session`, `VerificationToken`) | absent | ⚠️ PrismaAdapter configured anyway |
| Migration history | absent | ❌ `db push` only |
| Cover required for publication | not enforced | ❌ |
| `endAt > startAt` | not enforced | ❌ |
| `publishedAt` set on publish | only via unused service | ⚠️ |

---

## 13. Next steps — roadmap to a complete MVP

Estimates assume one experienced developer familiar with Next.js. Order matters: do not start deployment (Step 7) before Steps 0–4 are green.

### Step 0 — Stop the bleeding (0.5–1 day)
1. **Rotate secrets:** Cloudinary API secret + database password; regenerate `NEXTAUTH_SECRET`; rewrite `.env.example` with placeholders only.
2. **Restore draft privacy:** hardcode `PUBLISHED` in the public list query and slug lookup; delete `status` from the public filter schema; return 404 for drafts; write the first regression test.
3. **Make logout work:** replace the raw form with `signOut({ callbackUrl: '/admin/login' })`; add `trustHost: true` and `AUTH_URL`/`AUTH_SECRET` env names (NextAuth v5 reads `AUTH_SECRET`); verify under `next start`.
4. **Fix admin navigation:** add `app/admin/page.tsx` redirecting to `/admin/dashboard` (or make the dashboard the index) and remove dead links until `/admin/events` exists.

**Done when:** `next start` login/logout work; `GET /api/public/events` cannot return a draft even with `?status=DRAFT`; no real secrets in any example file.

### Step 1 — Make auth and the admin shell real (1–2 days)
- Add a server-side admin layout (`app/admin/(protected)/layout.tsx`) that calls `auth()` and `redirect('/admin/login')`, or add `proxy.ts` for an optimistic redirect **plus** server checks on every page and route. Follow `node_modules/next/dist/docs/01-app/01-getting-started/16-proxy.md` (Next 16 renamed Middleware to Proxy).
- Replace the dual auth sources: use `useSession()` in client components (or hydrate the Zustand store from the session once in the layout). Delete `isAuthenticated` gating in pages that already sit under the protected layout.
- Remove `PrismaAdapter` (JWT + credentials does not need it) or add the adapter models.
- Update `lastLoginAt` on successful `authorize`.
- Add a safe admin-provisioning script (`scripts/create-admin.ts`) with password hashing and no default credentials; remove `admin123` from seeds.

**Done when:** an anonymous request to any `/admin/*` page is redirected server-side; a logged-in admin sees their email and can log out; the seeded weak password is gone.

### Step 2 — Complete the event backend (2–3 days)
- Build `GET/PATCH/DELETE /api/admin/events/[id]`, `POST .../publish`, `POST .../unpublish`, `GET /api/admin/dashboard`, `GET /api/public/faculties`, `GET /api/public/categories`.
- Accept JSON consistently. Upload the image **before** creating the event and pass `coverImageUrl` + `coverImagePublicId` (see Step 3); if you keep multipart, parse `formData()` server-side and upload there.
- Add Zod `superRefine`: `endAt > startAt`, `venue` required for `IN_PERSON`, no venue for `ONLINE`, cover required when `PUBLISHED`, safe URL schemes.
- Introduce explicit DTOs (`toEventDto`, `toAdminEventDto`) — never serialize Prisma rows directly; never return `passwordHash`.
- Implement `scope` (`upcoming`/`past`/`all`), default sort per scope, combined filters, and a consistent error envelope (spec suggests 422 for validation).
- Decide and implement the deletion policy (soft delete + Cloudinary cleanup, or hard delete documented).
- Remove or protect the mutating functions in `events.service.ts`.

**Done when:** the full state machine (draft → preview → publish → unpublish → public visibility) can be driven by API calls, and every rule in PRD §Validation is covered by a test.

### Step 3 — Images / Cloudinary (1–2 days)
- Server-only Cloudinary config; `POST /api/admin/uploads/signature` returning a short-lived signature for authenticated admins.
- Browser uploads directly to Cloudinary, then posts `public_id` + `secure_url` to the event API.
- Validate MIME type and size (10 MB) server-side, not only in the browser.
- Handle replacement and deletion (destroy old asset), and document orphan cleanup.
- Show upload progress/errors in the form; block save when upload fails.

**Done when:** a real image upload persists `coverImageUrl` + `coverImagePublicId`, replacing it deletes the old asset, and no secret reaches the browser.

### Step 4 — Admin UI completion (2–3 days)
- Extract a shared `EventForm` used by create and edit (removes ~450 duplicated lines).
- Load faculties/categories from the API instead of hardcoded slugs.
- Build `/admin/events`: table/cards with real search, status filter, pagination, publish/unpublish and delete with a confirmation dialog.
- Load edit/preview data from the server by ID (not from an in-memory store), so a page refresh works.
- Fix the dashboard: remove the duplicate effect, compute counts from the real endpoint (or the service), drop the hardcoded notification "3".
- Handle loading/empty/error/success states and mobile layout per the design exports.

**Done when:** an admin can create, edit, preview, publish, unpublish and delete an event entirely from the UI, surviving a refresh.

### Step 5 — Public site on real data + SEO (2 days)
- Replace homepage mock data with the nearest upcoming published events; add the empty state; use slugs, not IDs.
- Convert listing/details to Server Components; read `searchParams` and keep filters in the URL; add scope tabs (upcoming/past/all), search, faculty/category filters, pagination.
- `notFound()` for unknown/unpublished slugs → real 404 status.
- Multi-day formatting ("15–17 نوفمبر 2025") and clear online vs in-person presentation; gate `onlineUrl` behind the confirmed policy.
- Add `generateMetadata`, Open Graph, canonical URLs, `sitemap.ts`, `robots.ts`, JSON-LD.
- Extract the shared public header/footer.

**Done when:** the public site renders DB content with no mock data, filters work from the URL, unknown slugs return 404, and every page has accurate metadata.

### Step 6 — QA and hardening (2–3 days)
- Add `jest.config.ts` with `next/jest` + `jest-environment-jsdom`; fix the `setup.ts` placement; add `@testing-library/react`.
- Unit tests: Zod rules, date helpers, slug generation, DTO mapping.
- Integration tests: authorization on every admin route, draft privacy, publish/unpublish, filters/pagination.
- E2E (Playwright or similar): login → create → publish → public view → unpublish.
- Fix all 4 ESLint errors and the noisy warnings; remove `cacheComponents`/`partialPrefetching` unless intentionally adopted and made build-clean; upgrade React 19.
- Accessibility pass (labels, focus, contrast, keyboard), performance pass (RSC, image sizes), security review (headers, rate limiting, no secrets).

**Done when:** `lint`, `tsc`, `test`, and `build` all pass with zero errors, and the E2E happy path is green.

### Step 7 — Deployment (1 day)
- Create the production database and a committed migration history (`prisma migrate dev` → `migrate deploy`).
- Configure environment variables and Cloudinary in the host; confirm HTTPS and domain.
- Provision the first admin securely; verify backups, logs, rollback.
- Update `README.md` to match reality (structure, versions, commands, test setup).

**Done when:** the production URL serves the public site, admin login works over HTTPS, and a restore drill succeeds.

### Milestones

| Milestone | Includes | Outcome |
|---|---|---|
| **M1 — Demo-ready vertical slice** | Steps 0–2 (+ minimal Step 3) | Login, create with real image, publish, see publicly |
| **M2 — Feature-complete MVP** | Steps 3–5 | All documented pages/routes work |
| **M3 — Release candidate** | Step 6 | Tests/lint/build green, security reviewed |
| **M4 — Live** | Step 7 | Deployed with backups |

**Estimated remaining effort:** ~2.5–3.5 focused weeks (M1 ≈ 4–6 days, M2 ≈ 5–7 days, M3 ≈ 2–3 days, M4 ≈ 1 day).

---

## 14. Definition of Done mapping (`docs/TASKS.md`)

| DoD item | Status | Notes |
|---|---|---|
| Acceptance criteria met | ❌ | Draft privacy, admin CRUD, publish/unpublish, cover rule all fail |
| Loading/empty/error/success states | 🟡 | Some spinners/labels; no route-level boundaries or toasts rendered (store exists, no toast host) |
| RTL and responsive checked | 🟡 | RTL shell solid; mobile tables/forms partially adapted |
| Validation and authorization enforced | ❌ | Client-only page protection; missing server rules |
| Tests/checks pass | ❌ | Lint fails, Jest fails, no tests |
| Report files changed, checks, issues | 🟡 | This document covers the review side |

---

## 15. Decisions still needed from the owner

1. Official faculty list (the 18 seeded names are unverified) and Arabic category names.
2. May `onlineUrl` be shown publicly, or is it an attendee-only link?
3. Delete = soft archive or permanent? What happens to Cloudinary assets?
4. Hosting provider, production database, domain/subdomain.
5. Cloudinary account owner, folder convention, transformations, max size.
6. Who provisions admins, and how is the initial password delivered/changed?
7. Backup frequency/retention and restore owner.
8. Is publication immediate or reviewed (README says immediate)?
9. Confirm display timezone `Africa/Cairo` for all events.

---

## 16. Housekeeping before the next commit

- Commit the untracked work (`app/admin/dashboard`, `app/admin/events`, `app/api/admin/stats`, `app/events`, `src/features/events/lib/event-query.ts`, `src/lib/next-utils.ts`, `prisma/seed.mjs`) or it will be lost.
- Stop ignoring `/docs` and `/design` — the spec and source designs should be versioned (`.gitignore` lines 43–44).
- Delete the duplicate `prisma/seed.ts` or `prisma/seed.mjs` and keep one source of truth.
- Remove unused dependencies (`next-intl`, `cloudinary` until used, `framer-motion`, `lucide-react`, Radix, `next-themes`, `date-fns`) or adopt them deliberately.
- Add `prisma/migrations/` to the repo once the schema stabilizes.
- Replace the inaccurate README sections (Tailwind 4, `src/app`, Jest + RTL, duplicate workspace lines).

---

## Appendix A — Files reviewed

- **Docs:** `docs/PRD.md`, `docs/PROJECT_BRIEF.md`, `docs/ARCHITECTURE.md`, `docs/DATABASE_SCHEMA.md`, `docs/API_SPEC.md`, `docs/USER_FLOWS.md`, `docs/Design.md`, `docs/TASKS.md`, `docs/OPEN_QUESTIONS.md`, `docs/AGENT_RULES.md`, `README.md`, `AGENTS.md`
- **Design:** 10 screen PNGs, 10 `code.html` exports, `design/nilotic_editorial/DESIGN.md`
- **App:** `app/layout.tsx`, `app/page.tsx`, `app/globals.css`, `app/events/page.tsx`, `app/events/[slug]/page.tsx`, `app/admin/layout.tsx`, `app/admin/login/page.tsx`, `app/admin/dashboard/page.tsx`, `app/admin/events/{create,[id]/edit,[id]/preview}`, all 5 API routes
- **Source:** all 24 files under `src/` (auth, events, stores, lib, validation, tests setup)
- **Data/config:** `prisma/schema.prisma`, `prisma/seed.ts`, `prisma/seed.mjs`, `next.config.ts`, `tailwind.config.js`, `tsconfig.json`, `eslint.config.mjs`, `postcss.config.mjs`, `.env.example`, `.gitignore`, `package.json`, `pnpm-workspace.yaml`

## Appendix B — Commands used

```bash
node node_modules/typescript/bin/tsc --noEmit
node node_modules/eslint/bin/eslint.js .
node node_modules/next/dist/bin/next build
node node_modules/jest/bin/jest.js
node node_modules/next/dist/bin/next dev  -p 3000
node node_modules/next/dist/bin/next start -p 3000   # and -p 3100
```

Runtime probes (via `fetch`): `/api/public/events`, `/api/public/events?status=DRAFT`, `/api/public/events/[slug]`, `/api/public/faculties`, `/api/admin/events`, `/api/admin/stats`, `/api/auth/csrf`, `/api/auth/callback/credentials`, `/api/auth/session`, `/api/auth/signout`, `/admin`, `/admin/dashboard`, `/admin/events`, `/admin/events/create`, `/events`, `/events/nope`.

## Appendix C — Temporary verification data

One `DRAFT` event (`مسودة سرية للاختبار`, format `ONLINE`) and one earlier test event were created through the authenticated admin API solely to verify draft privacy and the create path. Both were deleted immediately; the database is back to **0 events**.

---

*End of report. Update this file as milestones are completed.*
