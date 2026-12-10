# Open Questions — Resolve Before Affected Implementation

These details were not specified. Recommendations are not confirmed decisions.

## Critical
1. **Authentication:** Which library/session strategy? Recommendation: maintained Next.js-compatible auth library with credentials and secure sessions.
2. **End datetime:** Is end date/time required for every event? Recommendation: require both startAt and endAt; same date for one-day events.
3. **Online URL:** Is a meeting URL required? Is it public information or a private attendee link? Do not expose private meeting links publicly.
4. **Timezone:** Recommendation: store UTC, display `Africa/Cairo`. Confirm all events use Egypt local time.
5. **Deletion:** Hard delete or soft delete/archive? Recommendation: soft delete/archive to reduce accidental loss. Define Cloudinary cleanup.
6. **Cover image:** Confirmed required. Decide whether a draft may be saved before upload; publication should be blocked without cover.

## Content
7. Is short summary required or optional?
8. Is organizer required? What values are valid (faculty, department, activity, individual)?
9. Registration URL is assumed optional/external. Should CTA be hidden for past events?
10. Is optional gallery in MVP, or is cover image enough?
11. URL strategy: Arabic slug, transliterated slug, or opaque ID?
12. Provide official faculty list and approved category list. Do not invent university reference data.
13. How are homepage featured events selected? Recommendation: nearest upcoming published events automatically.

## Operations
14. Hosting provider, production database, domain/subdomain?
15. Cloudinary account owner, folder convention, max image size, allowed formats, transformations?
16. Who can provision additional admins? Use secure script/command that hashes passwords; never insert plaintext.
17. Backup frequency, retention, and restore owner?
18. Who verifies event information before publication? Is publication immediate or subject to approval?

## Current working assumptions
- Public users do not authenticate.
- Admins share one permission set.
- Stored publication status: DRAFT/PUBLISHED. Upcoming/ongoing/past is derived from dates.
- Faculties/categories are manually seeded.
- Listing defaults to upcoming, nearest start first.
- Registration URL optional; gallery optional.
- Provisional display timezone: Africa/Cairo.
- Public visibility of online URLs is not assumed until confirmed.
