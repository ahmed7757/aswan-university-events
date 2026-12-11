import type { Prisma, PrismaClient } from '@prisma/client'
import { publicEventSelect } from '@/features/events/lib/event-query'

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

function cairoParts(value: Date | string) {
  return new Intl.DateTimeFormat('ar-EG', {
    timeZone: 'Africa/Cairo',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).formatToParts(new Date(value)).reduce<Record<string, string>>((parts, part) => {
    parts[part.type] = part.value
    return parts
  }, {})
}

export function formatCairoDateRange(start: Date | string, end: Date | string) {
  const startParts = cairoParts(start)
  const endParts = cairoParts(end)
  const startDate = `${startParts.year}-${startParts.month}-${startParts.day}`
  const endDate = `${endParts.year}-${endParts.month}-${endParts.day}`
  const startTime = `${startParts.hour}:${startParts.minute}`
  const endTime = `${endParts.hour}:${endParts.minute}`

  if (startDate === endDate) {
    return `${startParts.day} ${startParts.month} ${startParts.year}، ${startTime} - ${endTime}`
  }

  return `${startParts.day} ${startParts.month} ${startParts.year}، ${startTime} - ${endParts.day} ${endParts.month} ${endParts.year}، ${endTime}`
}
