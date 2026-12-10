# Design System

## Direction
**University Editorial + Modern Digital Platform**: official, trustworthy, youthful, clean, and welcoming. Use strong editorial hierarchy, whitespace, restrained accents, and subtle motion.

Use the university logo supplied by the owner as-is. Do not redraw, recolor, crop, stretch, or distort it. Verify final tokens against the official logo/brand guide.

## Provisional palette
- Primary teal: `#087F82`
- Deep teal: `#07565B`
- Water blue: `#72A9D5`
- Gold accent: `#F5B83D`
- Warm off-white: `#F8F7F3`
- Main text: `#202B2D`
- Muted text: `#687477`
- Border: `#E3E8E6`
- Surface: `#FFFFFF`

## Typography and RTL
- Arabic-first; IBM Plex Sans Arabic or Cairo.
- Set `lang="ar"` and `dir="rtl"`.
- Prefer CSS logical properties.
- Check icons, breadcrumbs, pagination, forms, tables, and navigation in RTL.
- Keep numbers, URLs, and email addresses readable with direction isolation where needed.

## Layout and components
- Public pages: simple responsive header, centered content, event cards, filter toolbar, pagination, footer.
- Admin: right-side desktop sidebar; mobile drawer.
- Shared components: event card, status badge, date/location metadata, uploader, form field, dialog, toast, skeleton, empty/error state.
- Cards: subtle borders and restrained shadows; avoid visual clutter, heavy gradients, and glassmorphism.

## Event cards
Prioritize cover image, title, date/range, faculty/category, then summary. Use consistent image ratios and meaningful alt text.

## Motion/accessibility
Use purposeful subtle transitions; respect `prefers-reduced-motion`. Use semantic HTML, keyboard focus, labels, adequate contrast, accessible dialogs, and status text in addition to color.

## Responsive
Mobile-first. Event grids collapse to one column; filters wrap or move into a filter panel; admin table may become cards.

## Page inventory
Public: Homepage, Events Listing, Event Details.
Admin: Login, Dashboard Overview, Events Management, Create/Edit Event, Event Preview.
