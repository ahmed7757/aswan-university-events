# Project Brief

## Product
**Aswan University Events Platform** — an Arabic-first website that centralizes university events in one place.

## Goals
- Make university events easy to discover.
- Present event details consistently.
- Let authorized admins manage event content.
- Provide public search and filters.
- Keep the first release focused and maintainable.

## Users
**Public visitor:** browse published events, search/filter, and view event details. No account required.

**Administrator:** authenticated dashboard access; multiple admins share identical permissions. Accounts are created manually in the database. No public signup.

## Confirmed MVP pages
Public: Homepage, Events Listing, Event Details.
Admin: Login, Dashboard Overview, Events Management, Create/Edit Event, Event Preview.

## Confirmed product decisions
- Arabic only at launch; full RTL.
- Events can be in-person or online.
- Events can span multiple days.
- Cover image is required.
- Faculties and categories are manually seeded/maintained in the database; no dashboard CRUD in MVP.
- Multiple admins; same permission set.

## Out of scope unless approved
Student accounts, internal booking/ticketing/attendance, comments, ratings, notifications, mobile app, multiple languages, role hierarchy, faculty/category management UI, advanced analytics.

## Success criteria
Drafts never appear publicly; protected admin APIs enforce authentication; event forms validate on the server; multi-day and online/in-person events render correctly; published events are publicly discoverable; core flows work on mobile and desktop.
