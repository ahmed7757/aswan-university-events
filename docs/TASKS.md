# Implementation Task Plan

Work sequentially; do not proceed with failing checks.

## Phase 0 — Decisions and assets
- [ ] Resolve critical items in OPEN_QUESTIONS.md.
- [ ] Obtain approved university logo and brand guidance.
- [ ] Confirm official faculty names and initial categories.
- [ ] Confirm hosting, database, domain, Cloudinary ownership.

## Phase 1 — Foundation
- [ ] Create stable Next.js App Router + TypeScript app.
- [ ] Configure Tailwind, linting, formatting.
- [ ] Configure Arabic font and global RTL.
- [ ] Add design tokens, base components, public/admin layouts.
- [ ] Add `.env.example` with names only.

## Phase 2 — Database
- [ ] Implement Prisma models, relations, indexes, constraints.
- [ ] Configure PostgreSQL and migrations.
- [ ] Create seed script for confirmed faculties/categories.
- [ ] Create secure manual admin provisioning command/script.

## Phase 3 — Authentication
- [ ] Select auth/session library.
- [ ] Implement login/logout/session.
- [ ] Protect admin pages and every admin API.
- [ ] Test unauthenticated and authenticated access.

## Phase 4 — Event backend
- [ ] Shared Zod schemas.
- [ ] Event service/repository layer.
- [ ] Admin CRUD and publish/unpublish.
- [ ] Public listing/details.
- [ ] Search, filters, sorting, pagination.
- [ ] Test draft privacy and date classification.

## Phase 5 — Images
- [ ] Configure Cloudinary secrets server-side.
- [ ] Signed upload flow.
- [ ] File type/size restrictions.
- [ ] Persist URL and public ID.
- [ ] Define/test replacement, deletion, orphan cleanup.

## Phase 6 — Admin UI
- [ ] Login, dashboard, events management.
- [ ] Create/edit form and preview.
- [ ] Loading, empty, error, validation, success states.
- [ ] Responsive mobile behavior.

## Phase 7 — Public UI
- [ ] Homepage, listing, filters, details.
- [ ] Multi-day date display.
- [ ] Online/in-person presentation.
- [ ] SEO metadata and social previews.

## Phase 8 — QA
- [ ] Unit tests for validation/date logic.
- [ ] Integration tests for APIs and authorization.
- [ ] End-to-end public/admin flows.
- [ ] Test event status, dates, formats, uploads.
- [ ] Responsive, accessibility, performance, security review.

## Phase 9 — Deployment
- [ ] Production database and environment variables.
- [ ] Run migrations; configure Cloudinary.
- [ ] Deploy, configure domain/HTTPS.
- [ ] Provision first admin securely.
- [ ] Verify backups, logs, and rollback.

## Definition of Done
Acceptance criteria met; loading/empty/error/success states handled; RTL and responsive behavior checked; validation and authorization enforced; tests/checks pass; agent reports files changed, checks run, and remaining issues.
