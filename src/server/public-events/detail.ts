import type { Prisma, PrismaClient } from '@prisma/client'
import { buildPublicEventOrderBy, publicEventSelect, publishedOnlyWhere } from '@/server/events/query'
import { cacheLife, cacheTag } from 'next/cache'
import { prisma } from '@/lib/prisma'
export { formatCairoDateRange } from '@/lib/dates'

export const publicEventDetailSelect = {
  ...publicEventSelect,
  beneficiaries: true,
} satisfies Prisma.EventSelect

export function resolvePublicEventSlug(input: string): string | null {
  try {
    return decodeURIComponent(input)
  } catch {
    return null
  }
}

export async function loadPublishedEvent(prisma: PrismaClient, slug: string) {
  const event = await prisma.event.findFirst({
    where: { slug, ...publishedOnlyWhere },
    select: publicEventDetailSelect,
  })
  return event
}

export function loadRelatedPublishedEvents(prisma: PrismaClient, categorySlug: string, excludeId: string) {
  return prisma.event.findMany({
    where: {
      ...publishedOnlyWhere,
      id: { not: excludeId },
      category: { slug: categorySlug },
    },
    orderBy: buildPublicEventOrderBy({ q: '', faculty: '', domain: '', scope: 'all', page: 1, sort: 'startAt_ASC' }),
    take: 3,
    select: publicEventSelect,
  })
}

/**
 * Cached published-event detail (Phase 6B). Published-only via
 * loadPublishedEvent, so a DRAFT/PENDING event can never enter the cache;
 * no actor/session data in the cached scope.
 */
export async function loadCachedPublishedEvent(slug: string) {
  'use cache'
  cacheLife('hours')
  cacheTag('events')
  return loadPublishedEvent(prisma, slug)
}

export async function loadCachedRelatedPublishedEvents(categorySlug: string, excludeId: string) {
  'use cache'
  cacheLife('hours')
  cacheTag('events')
  return loadRelatedPublishedEvents(prisma, categorySlug, excludeId)
}
