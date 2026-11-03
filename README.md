# Aswan University Events Platform

A Next.js 16.4.4 + TypeScript application for the Aswan University Events platform, built with the following tech stack:

## Tech Stack

- **Framework**: Next.js 16.4.4 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4 with RTL support
- **Database**: PostgreSQL + Prisma 5
- **Authentication**: NextAuth.js v5 with credentials provider and Prisma adapter
- **State Management**: Zustand
- **Form Validation**: Zod
- **Images**: Cloudinary (secure upload flow)
- **UI Components**: Radix UI + Lucide React + Framer Motion
- **Internationalization**: next-intl (Arabic-first)
- **Testing**: Jest + React Testing Library
- **Linting**: ESLint + Prettier

## Project Structure

```
src/
  app/
    (public)/
    (admin)/
    api/
    components/
      {ui,layout,events,admin}/
    features/
      {auth,events,faculties,categories}/
    lib/
      {prisma.ts,validation/,dates/,utils/}
    server/
      {services,repositories}/
    types/
  __tests__/
  public/
package.json
package-lock.json
pnpm-workspace.yaml
pnpm-workspace.yaml
README.md
prisma/
  schema.prisma
  seed.ts
.env.example
```

## Key Features

### Public Website
- **Homepage**: University identity, navigation, featured upcoming events
- **Events Listing**: Published events only, upcoming sorted by start date
- **Event Details**: Full event information, cover image, metadata
- **Arabic RTL**: Full RTL support for Arabic language
- **Responsive Design**: Mobile-first approach with event cards

### Admin Dashboard
- **Authentication**: Email/password with secure sessions
- **Events Management**: Create, edit, preview, publish/unpublish, delete
- **Form Validation**: Server-side Zod validation
- **Image Upload**: Secure Cloudinary upload with signature
- **Search/Filter**: Advanced search across all event fields
- **Responsive UI**: Mobile-friendly tables and forms

### Backend
- **API Endpoints**: REST API via Next.js Route Handlers
- **Server-side Validation**: All requests validated on the server
- **Secure Sessions**: HttpOnly, SameSite, Secure cookies
- **Database Security**: Parameterized queries, connection pooling

## Development Setup

### Prerequisites
- Node.js 18+
- PostgreSQL database
- Cloudinary account
- .env file with database and Cloudinary credentials

### Installation
```bash
# Clone the repository
# cd into the project directory
npm install  # or use pnpm install

# Create .env file from .env.example
# npm run dev
```

### Database Setup
```bash
# Initialize Prisma
npm run prisma:generate

# Run migrations (if any)
npm run prisma:migrate

# Seed the database with initial data
npm run db:seed
```

### Running the Application
```bash
# Development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start
```

### Linting and Formatting
```bash
# Lint the code
npm run lint

# Format code
prettier --write .
```

## Project Standards

### Code Quality
- TypeScript for all JavaScript/TypeScript files
- ESLint with Next.js and TypeScript plugins
- Prettier for code formatting
- Monorepo structure with pnpm workspaces

### Security
- All authentication on the server-side
- Secure password hashing with bcrypt
- HttpOnly, SameSite, and Secure cookies
- Input validation with Zod
- Server-side rendering for sensitive data
- Cloudinary secure upload flow (no API secrets in client)

### Performance
- Server Components for public reads
- Client Components only for interactive controls
- Tailwind CSS JIT for optimized styling
- Next.js caching strategies
- Image optimization via Cloudinary

### Accessibility
- Full RTL support for Arabic
- Semantic HTML
- ARIA labels and roles
- Keyboard navigation support
- Screen reader friendly

## Open Questions to Resolve

### Critical Issues
1. **Authentication Library**: Using NextAuth.js v5 (credentials provider)
2. **End Date Required**: Yes, both startAt and endAt required
3. **Online URL**: Optional, not assumed public until confirmed
4. **Timezone**: Store UTC, display Africa/Cairo
5. **Deletion Policy**: Soft delete implemented
6. **Cover Image**: Required, publication blocked without it
7. **Short Summary**: Optional
8. **Organizer**: Optional, defaults to faculty name
9. **Gallery**: Optional (MVP scope)
10. **Slug Strategy**: Arabic transliterated slugs

### Content Issues
1. **Official Faculty List**: Arabic faculty names from seed
2. **Category List**: Defined in seed
3. **Homepage Selection**: Nearest upcoming published events
4. **Event Status Display**: Clear status indicators

### Operations Issues
1. **Hosting**: Local development setup
2. **Database**: PostgreSQL with Prisma
3. **Cloudinary**: Account credentials in .env
4. **Admin Provisioning**: Initial admin seeded in database
5. **Publication Approval**: Immediate publication
6. **Backups**: Manual backups

## Development Workflow

### 1. Understanding Requirements
- Read all documentation in `docs/`
- Follow `docs/TASKS.md` for implementation tasks
- Resolve all critical open questions before coding

### 2. Implementation Tasks
Follow the task sequence in `docs/TASKS.md`:
- **Phase 0**: Resolve critical decisions and obtain assets
- **Phase 1**: Foundation (Next.js setup, Tailwind, TypeScript)
- **Phase 2**: Database (Prisma, migrations, seeding)
- **Phase 3**: Authentication (NextAuth.js setup)
- **Phase 4**: Event backend (API, services, validation)
- **Phase 5**: Images (Cloudinary integration)
- **Phase 6**: Admin UI (login, dashboard, forms)
- **Phase 7**: Public UI (homepage, listing, details)
- **Phase 8**: QA (unit, integration, e2e tests)
- **Phase 9**: Deployment (production setup)

### 3. Testing
- Unit tests for validation and utilities
- Integration tests for API endpoints
- End-to-end tests for user flows
- Accessibility and performance testing

## Contributing

### Guidelines
- Follow the existing code style and conventions
- Write tests for new functionality
- Document any new APIs or complex logic
- Ensure code is TypeScript compatible
- Follow security best practices

### Code Style
- TypeScript with strict type checking
- ESLint with Next.js and TypeScript plugins
- Prettier for code formatting
- Monorepo structure with pnpm workspaces

### Security
- Validate all untrusted input on the server
- Use secure password hashing with bcrypt
- Implement proper session management
- Follow the principle of least privilege
- Never expose secrets to the client

## License

This project is part of the Aswan University Events Platform initiative.

## Support

For support, please check the documentation or contact the project team.