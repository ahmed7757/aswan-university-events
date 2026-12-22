import 'server-only'
import { logger } from '@/lib/logger'

import type { Prisma, PrismaClient } from '@prisma/client'
import type { EventFilter } from '@/features/events/types/event.types'
import {
  resolvePublicEventFilters,
  PUBLIC_PAGE_SIZE,
  type PublicEventFilters,
} from '@/server/public-events/filters'
import {
  buildPublicDomainBreakdown,
  publicHomeDomains,
} from '@/server/public-home'
import { endOfCairoDate, getCairoDayRange, startOfCairoDate } from '@/lib/dates'
import { cacheLife, cacheTag } from 'next/cache'
import { prisma } from '@/lib/prisma'

/**
 * Server-only event query layer.
 *
 * One place for the event filtering/sorting rules that pages and route
 * handlers used to duplicate, plus the page data loaders built on them.
 * The distinct public constraints are preserved:
 *
 * - Public page listing: published-only, text search matches title OR
 *   summary, upcoming/past/all scope on `endAt`, id tiebreak on sorting,
 *   and the no-upcoming fallback to latest published events.
 * - Public API: published-only ANDed with the generic filter (title-only
 *   search, optional status/date range), single-field sorting.
 * - Admin API: generic filter plus the actor's faculty scope (applied by
 *   the handler), single-field sorting.
 *
 * No caching is added here; every loader queries on each call.
 */

export const publicEventSelect = {
  id: true,
  title: true,
  description: true,
  summary: true,
  slug: true,
  startAt: true,
  endAt: true,
  format: true,
  venue: true,
  onlineUrl: true,
  organizer: true,
  coverImageUrl: true,
  registrationUrl: true,
  publishedAt: true,
  faculty: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
  category: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
  images: {
    select: {
      id: true,
      url: true,
      altText: true,
      sortOrder: true,
    },
  },
} satisfies Prisma.EventSelect

/** The public result set is always published-only. */
export const publishedOnlyWhere: Prisma.EventWhereInput = { status: 'PUBLISHED' }

export const publicHomeEventWhere = publishedOnlyWhere
export const publicHomeEventOrderBy: Prisma.EventOrderByWithRelationInput[] = [
  { publishedAt: 'desc' },
  { id: 'desc' },
]

function titleSearchCondition(title: string): Prisma.EventWhereInput {
  return { title: { contains: title, mode: 'insensitive' } }
}

function textSearchCondition(query: string): Prisma.EventWhereInput {
  return {
    OR: [
      titleSearchCondition(query),
      { summary: { contains: query, mode: 'insensitive' } },
    ],
  }
}

function facultySlugCondition(slug: string): Prisma.EventWhereInput {
  return { faculty: { slug } }
}

function categorySlugCondition(slug: string): Prisma.EventWhereInput {
  return { category: { slug } }
}

/**
 * Generic event filter shared by the admin API and the public API.
 * Callers add their own constraints (faculty scope, published-only).
 */
export function buildEventWhere(filter: EventFilter): Prisma.EventWhereInput {
  const conditions: Prisma.EventWhereInput[] = []

  if (filter.title) conditions.push(titleSearchCondition(filter.title))
  if (filter.faculty) conditions.push(facultySlugCondition(filter.faculty))
  if (filter.category) conditions.push(categorySlugCondition(filter.category))
  if (filter.status) conditions.push({ status: filter.status })
  if (filter.startDate) conditions.push({ startAt: { gte: startOfCairoDate(filter.startDate) } })
  if (filter.endDate) conditions.push({ endAt: { lte: endOfCairoDate(filter.endDate) } })

  return conditions.length > 0 ? { AND: conditions } : {}
}

/** Public page listing filter: published-only, title-or-summary search, date scope. */
export function buildPublicEventWhere(
  filters: PublicEventFilters,
  now: Date,
): Prisma.EventWhereInput {
  const conditions: Prisma.EventWhereInput[] = [publishedOnlyWhere]

  if (filters.q) conditions.push(textSearchCondition(filters.q))
  if (filters.faculty) conditions.push(facultySlugCondition(filters.faculty))
  if (filters.domain) conditions.push(categorySlugCondition(filters.domain))
  if (filters.scope === 'upcoming') conditions.push({ endAt: { gte: now } })
  if (filters.scope === 'past') conditions.push({ endAt: { lt: now } })

  return { AND: conditions }
}

/** Single-field sorting used by the admin and public APIs. */
export function buildEventOrderBy(
  sort: string | undefined,
): Prisma.EventOrderByWithRelationInput {
  switch (sort) {
    case 'startAt_DESC':
      return { startAt: 'desc' }
    case 'title_ASC':
      return { title: 'asc' }
    case 'title_DESC':
      return { title: 'desc' }
    case 'createdAt_ASC':
      return { createdAt: 'asc' }
    case 'createdAt_DESC':
      return { createdAt: 'desc' }
    case 'startAt_ASC':
    default:
      return { startAt: 'asc' }
  }
}

/**
 * Public page sorting: the same primary field/direction as the APIs for
 * the shared sort values, plus an id tiebreak in the same direction so
 * pagination is stable.
 */
export function buildPublicEventOrderBy(
  filters: PublicEventFilters,
): Prisma.EventOrderByWithRelationInput[] {
  const primary = buildEventOrderBy(filters.sort)
  const direction = Object.values(primary)[0] as 'asc' | 'desc'
  return [primary, { id: direction }]
}

// ---------------------------------------------------------------------------
// Page data loaders. Pages keep presentation and their existing error
// handling; these own the queries. The Prisma client is passed in so
// tests can use local fixtures instead of a live database.
// ---------------------------------------------------------------------------

export async function loadPublicHomeData(prisma: PrismaClient) {
  const { gte: startOfTodayInCairo } = getCairoDayRange()
  const [events, faculties, facultyGroups, categories, categoryGroups, publishedCount, upcomingCount] = await Promise.all([
    prisma.event.findMany({ where: publicHomeEventWhere, orderBy: publicHomeEventOrderBy, take: 6, select: publicEventSelect }),
    prisma.faculty.findMany({ orderBy: { name: 'asc' }, select: { id: true, name: true, slug: true } }),
    prisma.event.groupBy({ by: ['facultyId'], where: publicHomeEventWhere }),
    prisma.category.findMany({ where: { slug: { in: publicHomeDomains.map((domain) => domain.slug) } }, select: { id: true, slug: true, name: true } }),
    prisma.event.groupBy({ by: ['categoryId'], where: publicHomeEventWhere, _count: { _all: true } }),
    prisma.event.count({ where: publicHomeEventWhere }),
    prisma.event.count({ where: { ...publicHomeEventWhere, startAt: { gte: startOfTodayInCairo } } }),
  ])
  return {
    events,
    faculties,
    publishedFacultyCount: facultyGroups.length,
    publishedCount,
    upcomingCount,
    domainBreakdown: buildPublicDomainBreakdown(
      publicHomeDomains.map((domain) => ({
        ...domain,
        id: categories.find((category) => category.slug === domain.slug)?.id,
        name: categories.find((category) => category.slug === domain.slug)?.name || domain.name,
      })),
      categoryGroups,
    ),
  }
}

export async function loadPublicEventsListing(
  prisma: PrismaClient,
  requestedFilters: PublicEventFilters,
  scopeExplicit: boolean,
  now: Date = new Date(),
) {
  const where = buildPublicEventWhere(requestedFilters, now)
  const [initialEvents, initialCount, faculties, categories] = await prisma.$transaction([
    prisma.event.findMany({ where, skip: (requestedFilters.page - 1) * PUBLIC_PAGE_SIZE, take: PUBLIC_PAGE_SIZE, orderBy: buildPublicEventOrderBy(requestedFilters), select: publicEventSelect }),
    prisma.event.count({ where }),
    prisma.faculty.findMany({ orderBy: { name: 'asc' }, select: { name: true, slug: true } }),
    prisma.category.findMany({ orderBy: { name: 'asc' }, select: { name: true, slug: true } }),
  ])

  let events = initialEvents
  let totalCount = initialCount
  const resolved = resolvePublicEventFilters(requestedFilters, totalCount, scopeExplicit)
  const filters = resolved.filters
  if (resolved.fellBackToAll) {
    try {
      const fallbackWhere = buildPublicEventWhere(filters, now)
      ;[events, totalCount] = await prisma.$transaction([
        prisma.event.findMany({ where: fallbackWhere, skip: 0, take: PUBLIC_PAGE_SIZE, orderBy: buildPublicEventOrderBy(filters), select: publicEventSelect }),
        prisma.event.count({ where: fallbackWhere }),
      ])
    } catch (error) {
      logger.error('public-events-query', 'Failed to load fallback public events', error)
    }
  }

  return { events, totalCount, faculties, categories, filters, fellBackToAll: resolved.fellBackToAll }
}

export async function loadFacultyDirectory(prisma: PrismaClient) {
  return prisma.$transaction(async (transaction) => {
    const faculties = await transaction.faculty.findMany({
      select: { id: true, name: true, slug: true },
    })
    const publishedCounts = await transaction.event.groupBy({
      by: ['facultyId'],
      where: publishedOnlyWhere,
      orderBy: { facultyId: 'asc' },
      _count: { facultyId: true },
    })
    return [faculties, publishedCounts] as const
  })
}

/**
 * Cached faculty directory for /faculties (Phase 6A proof route).
 * Published-only counts via loadFacultyDirectory; no actor/session data
 * enters this cached scope. Tagged 'events' so event changes can
 * revalidate it later.
 */
/**
 * Cached public home data (Phase 6B). Published-only via
 * loadPublicHomeData; no actor/session data in the cached scope.
 */
export async function loadCachedPublicHomeData() {
  'use cache'
  cacheLife('hours')
  cacheTag('events')
  return loadPublicHomeData(prisma)
}

export async function loadCachedFacultyDirectory() {
  'use cache'
  cacheLife('hours')
  cacheTag('events')
  return loadFacultyDirectory(prisma)
}

/**
 * Cached sitemap entries (Phase 8A). Published-only via publishedOnlyWhere,
 * so DRAFT/PENDING/REJECTED can never appear; approve's existing
 * revalidateTag('events', { expire: 0 }) refreshes it. Callers handle
 * database failures outside this cached scope so a failure is not cached.
 */
export async function loadCachedPublishedEventSitemap() {
  'use cache'
  cacheLife('hours')
  cacheTag('events')
  return prisma.event.findMany({
    where: publishedOnlyWhere,
    select: { slug: true, publishedAt: true },
    orderBy: { publishedAt: 'desc' },
  })
}

export const REVIEW_QUEUE_PAGE_SIZE = 10

export async function loadReviewQueue(prisma: PrismaClient) {
  const pendingWhere = { status: 'PENDING' as const }
  const [totalCount, events] = await prisma.$transaction([
    prisma.event.count({ where: pendingWhere }),
    prisma.event.findMany({
      where: pendingWhere,
      orderBy: [{ submittedAt: 'asc' }, { createdAt: 'asc' }],
      take: REVIEW_QUEUE_PAGE_SIZE,
      select: {
        id: true,
        title: true,
        submittedAt: true,
        faculty: { select: { name: true } },
        category: { select: { name: true } },
      },
    }),
  ])
  return { totalCount, events }
}
