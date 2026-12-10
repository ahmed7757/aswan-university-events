# Database Schema — Logical Proposal

This is a logical model, not final Prisma syntax. Resolve relevant open questions before migrations.

## Admin
`id` UUID, `name`, unique normalized `email`, `passwordHash`, timestamps, optional `lastLoginAt`.
No public signup. Multiple rows allowed; all admins have same permissions. Never store plaintext passwords.

## Faculty
`id`, unique `name`, unique `slug`, optional `isActive`, timestamps.
Manually seeded/maintained; no dashboard CRUD.

## Category
`id`, unique `name`, unique `slug`, optional `isActive`, timestamps.
Manually seeded/maintained; no dashboard CRUD.

## Event
Suggested fields:
- `id` UUID, `title`, unique `slug`.
- `summary` nullable until requiredness decided.
- `description` text.
- `facultyId`, `categoryId`.
- `organizerName` nullable until requiredness decided.
- `format` enum: `IN_PERSON`, `ONLINE`.
- `venue` nullable; required for in-person events.
- `onlineUrl` nullable; policy unresolved.
- `startAt`, `endAt` timestamps.
- `coverImageUrl`, `coverImagePublicId` (cover required).
- `registrationUrl` nullable.
- `status` enum: `DRAFT`, `PUBLISHED`.
- `createdByAdminId`, `updatedByAdminId`.
- `createdAt`, `updatedAt`, optional `publishedAt`.

Rules:
- `endAt > startAt`.
- Status is stored; upcoming/ongoing/past is derived from dates.
- Drafts excluded from all public queries.
- Unique slug collision handling required.
- Store timestamps consistently; UTC in DB recommended, display timezone provisionally `Africa/Cairo`.

## EventImage (optional gallery)
`id`, `eventId`, `url`, `publicId`, optional `altText`, `sortOrder`, `createdAt`.

## Relationships
Faculty 1—many Events; Category 1—many Events; Admin 1—many created/updated Events; Event 1—many EventImages.

## Indexes
Unique: Admin.email, Faculty.slug, Category.slug, Event.slug.
Useful indexes: Event(status,startAt), Event(facultyId,startAt), Event(categoryId,startAt), Event(updatedAt).

## Derived date scope
- Upcoming: `startAt > now`.
- Ongoing: `startAt <= now AND endAt >= now`.
- Past: `endAt < now`.
Confirm timezone and whether end time is mandatory before implementation.
