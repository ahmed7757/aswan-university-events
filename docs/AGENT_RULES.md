# Instructions for AI Coding Agents

## Read first
Read all project documents in `docs/`, especially PRD, Design, Architecture, Database Schema, API Spec, Tasks, and Open Questions.

## Non-negotiable product rules
1. Arabic-only launch and full RTL.
2. Multiple admins, all with equal permissions.
3. Admin accounts are manually provisioned in the database. No public signup.
4. Faculties/categories are seeded and maintained manually in the database. No dashboard CRUD.
5. Events support IN_PERSON and ONLINE.
6. Events may span multiple days.
7. Cover image is required.
8. Drafts must never appear in public pages or public APIs.
9. Do not add unapproved features.

## Engineering rules
- Use stable compatible dependencies and Next.js App Router + TypeScript.
- Do not enable experimental features or Turbopack unless requested.
- Validate all untrusted input on the server with Zod.
- Enforce authorization on every admin operation server-side.
- Never store plaintext passwords.
- Never expose secrets or Cloudinary API secret to the browser.
- Do not trust arbitrary client-supplied asset URLs.
- Do not render arbitrary HTML without sanitization.
- Prefer Server Components for server-rendered reads.
- Use client-state libraries only when justified.
- Avoid unnecessary dependencies and abstractions.
- Do not use mock data as production data.
- Do not claim incomplete functionality is complete.

## Workflow for each task
1. Inspect the repository and existing code.
2. Read relevant docs.
3. State a short implementation plan.
4. Implement only the requested task.
5. Run relevant lint, typecheck, tests, and build.
6. Fix regressions caused by the change.
7. Report changed files, checks/results, and remaining issues.

## Clarification
If a task depends on an unresolved item or conflicts with documentation, ask the owner. Never silently invent product policy.

## Safety
Do not overwrite user work without inspecting it. Do not delete unrelated files. Never commit `.env`, credentials, secrets, or production data.
