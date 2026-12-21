import type { Prisma, PrismaClient } from '@prisma/client'
import { buildPublicEventOrderBy, publicEventSelect, publishedOnlyWhere } from '@/server/events/query'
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
