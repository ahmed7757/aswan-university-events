# Product Requirements Document

## Product rules
- Public browsing requires no login.
- Only authenticated admins can manage events.
- All admins have equal permissions.
- No public signup; admin accounts are provisioned manually.
- Faculties/categories are reference data managed manually in the database.
- Draft events are private; published events are public.

## Public website
### Homepage
- University identity and navigation.
- Feature upcoming published events.
- Link to the full events listing.
- No fabricated statistics.
- Useful empty state if there are no upcoming events.

### Events listing
- Published events only.
- Default scope: upcoming, nearest start date first.
- Scope filter: upcoming / past / all.
- Search by title; filter by faculty and category.
- Pagination.
- Persist filters and pagination in URL query parameters.
- Past events default sort: most recent past event first.

### Event details
Show title, faculty, category, date/time range, format, venue or online information, organizer, description, cover image, optional gallery, and optional registration link.
Return 404 for drafts/unpublished events on public routes.
Show multi-day date ranges clearly.
Do not expose online meeting links publicly until the owner confirms they are intended for public display.

## Admin
- Login/logout; no signup.
- Dashboard counts based on real database records.
- Events management includes drafts and published events.
- Search/filter by title, faculty, category, status, and date scope.
- Create/edit, preview, publish/unpublish, delete.
- Confirm destructive actions.
- Responsive table/cards.

## Event form fields
- Title (required).
- Summary (requiredness unresolved).
- Full description (required).
- Faculty and category (required).
- Organizer (requiredness unresolved).
- Format: IN_PERSON or ONLINE.
- Start and end date/time (end-time policy unresolved; recommended both required).
- Venue (required for in-person).
- Online URL (requiredness and public visibility unresolved).
- Cover image (required).
- Optional gallery.
- Optional external registration URL.
- Status: DRAFT or PUBLISHED.

## Validation
- End datetime must be later than start datetime.
- In-person events require venue.
- Online events must not require a physical venue.
- Validate URL fields.
- Cover image is required; decide whether drafts may be saved without one, but publication must be blocked without it.
- Validate on client and server.

## Non-functional requirements
Responsive, accessible, Arabic RTL, SEO for public pages, optimized images, server-side authorization, Zod validation, secure sessions, upload restrictions, useful loading/empty/error states, typed maintainable code.

## Acceptance criteria
- Unauthenticated users cannot access admin pages or APIs.
- Public users cannot retrieve draft content by ID or slug.
- Admin can create draft, edit, preview, publish, unpublish.
- Published event appears publicly; unpublishing removes it from public views without deleting it.
- Multi-day dates and both event formats display correctly.
- Missing cover image blocks publication.
- Filters/search can be combined and reflected in URL.
