# Architecture

## Recommended shape
One Next.js App Router application with TypeScript for the MVP. Use Next.js Route Handlers for a REST API rather than introducing a separate backend service without a concrete need.

Suggested folders:
```text
src/
  app/
    (public)/page.tsx
    (public)/events/page.tsx
    (public)/events/[slug]/page.tsx
    admin/login/page.tsx
    admin/(protected)/...
    api/public/...
    api/admin/...
  components/{ui,layout,events,admin}/
  features/{auth,events,faculties,categories}/
  lib/{prisma.ts,validation/,dates/}
  server/{services,repositories}/
  types/
prisma/{schema.prisma,seed.ts}
public/
docs/
```

## Stack
- Next.js App Router, React, TypeScript.
- Tailwind CSS.
- PostgreSQL + Prisma.
- Zod.
- Cloudinary.
- TanStack Query where client-side server-state interactions need it.
- Axios only where a shared client HTTP layer is useful; native `fetch` is fine in server code.
- Zustand only for genuine shared client state.
- Framer Motion for limited transitions.
- Lucide React.

Use stable compatible versions at implementation time. Do not enable experimental features or Turbopack unless requested.

## Data flow
Public: page/Route Handler → service → Prisma → PostgreSQL.
Admin mutation: UI → protected Route Handler → session/authorization → Zod → service → Prisma.
Images: authenticated admin requests short-lived upload signature → browser uploads directly to Cloudinary → app validates upload result and stores asset metadata. Never expose Cloudinary API secret to browser.

## Authentication
Use a maintained Next.js-compatible auth/session solution. Exact library is unresolved.
- Manually provision admin accounts.
- Store password hashes only.
- Secure, HttpOnly, SameSite cookies; Secure in production.
- Enforce auth on every admin page and API endpoint.
- No signup, invitation, password reset, or role-management UI in MVP unless approved.

## Rendering
Prefer Server Components for initial/public reads. Client Components only for interactive controls. Use URL query params as source of truth for listing filters. Revalidate public caches after mutations. Never cache drafts in public responses.

## Security
Server-side authorization; Zod validation; upload type/size restrictions; trusted Cloudinary workflow; secrets in environment variables; login rate limiting where practical; safe rendering/sanitization of descriptions; no stack traces in client responses; CSRF protection appropriate to chosen auth.
