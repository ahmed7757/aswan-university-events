# API Specification — Proposed REST Contract

Base path: `/api`. JSON unless specified. Standardize one response/error envelope throughout implementation.

## Public
### `GET /api/public/events`
Query: `q`, `scope=upcoming|past|all` (default upcoming), `faculty`, `category`, `page`, `pageSize`, `sort`.
Returns `items`, `pagination`, and optionally normalized filters.
Published records only. Upcoming sorted nearest first; past newest first.

### `GET /api/public/events/:slug`
Published event by slug. Return 404 for missing, draft, or unpublished event.

### `GET /api/public/faculties`
Return active faculty options.

### `GET /api/public/categories`
Return active category options.

## Authentication
Exact routes depend on selected auth library. If implemented with Route Handlers, define login/logout/session endpoints. Use secure cookies and generic credential errors. Never return password hashes.

## Admin (all require authenticated admin)
- `GET /api/admin/dashboard`
- `GET /api/admin/events` — all statuses; search/filter/pagination.
- `POST /api/admin/events` — create; default DRAFT.
- `GET /api/admin/events/:id`
- `PATCH /api/admin/events/:id`
- `POST /api/admin/events/:id/publish`
- `POST /api/admin/events/:id/unpublish`
- `DELETE /api/admin/events/:id` — only after deletion policy is decided.
- `POST /api/admin/uploads/signature` — short-lived Cloudinary signature.

## Validation and errors
Validate every request on server. Use ISO 8601 date serialization. Do not serialize Prisma models blindly; return explicit DTOs.

Example:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "راجع البيانات المدخلة.",
    "fields": { "title": "هذا الحقل مطلوب." }
  }
}
```
Suggested HTTP codes: 400 malformed, 401 unauthenticated, 403 forbidden, 404 missing/unpublished, 409 conflict, 422 validation, 429 rate limited, 500 unexpected. Never expose stack traces.
