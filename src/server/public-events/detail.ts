import type { Prisma, PrismaClient } from '@prisma/client'
import { publicEventSelect } from '@/features/events/lib/event-query'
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
    where: { slug, status: 'PUBLISHED' },
    select: publicEventDetailSelect,
  })
  return event
}

export function loadRelatedPublishedEvents(prisma: PrismaClient, categorySlug: string, excludeId: string) {
  return prisma.event.findMany({
    where: {
      status: 'PUBLISHED',
      id: { not: excludeId },
      category: { slug: categorySlug },
    },
    orderBy: [{ startAt: 'asc' }, { id: 'asc' }],
    take: 3,
    select: publicEventSelect,
  })
}
