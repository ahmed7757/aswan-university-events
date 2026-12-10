import { Prisma } from '@prisma/client'
import type { EventFilter } from '../types/event.types'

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

export function buildEventWhere(filter: EventFilter): Prisma.EventWhereInput {
  const conditions: Prisma.EventWhereInput[] = []

  if (filter.title) {
    conditions.push({
      title: {
        contains: filter.title,
        mode: 'insensitive',
      },
    })
  }

  if (filter.faculty) {
    conditions.push({
      faculty: {
        slug: filter.faculty,
      },
    })
  }

  if (filter.category) {
    conditions.push({
      category: {
        slug: filter.category,
      },
    })
  }

  if (filter.status) {
    conditions.push({ status: filter.status })
  }

  if (filter.startDate) {
    conditions.push({
      startAt: {
        gte: new Date(filter.startDate),
      },
    })
  }

  if (filter.endDate) {
    conditions.push({
      endAt: {
        lte: new Date(filter.endDate),
      },
    })
  }

  return conditions.length > 0 ? { AND: conditions } : {}
}

export function buildEventOrderBy(sort: string | undefined): Prisma.EventOrderByWithRelationInput {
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
