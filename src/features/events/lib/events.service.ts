"use server"

import { prisma } from '@/lib/prisma'
import { EventFormData, EventFilter } from '../types/event.types'
import { generateSlug } from '@/lib/utils'

export async function getEvents(filter: EventFilter = {}) {
  const {
    title,
    faculty,
    category,
    status,
    startDate,
    endDate,
    page = '1',
    pageSize = '10',
    sort = 'startAt_ASC',
  } = filter

  const skip = (parseInt(page) - 1) * parseInt(pageSize)
  const take = parseInt(pageSize)

  const where: any = {
    AND: [],
  }

  if (title) {
    where.AND.push({
      title: {
        contains: title,
        mode: 'insensitive',
      },
    })
  }

  if (faculty) {
    where.AND.push({
      faculty: {
        slug: faculty,
      },
    })
  }

  if (category) {
    where.AND.push({
      category: {
        slug: category,
      },
    })
  }

  if (status) {
    where.AND.push({
      status,
    })
  }

  if (startDate) {
    where.AND.push({
      startAt: {
        gte: new Date(startDate),
      },
    })
  }

  if (endDate) {
    where.AND.push({
      endAt: {
        lte: new Date(endDate),
      },
    })
  }

  const orderBy: any = {}
  switch (sort) {
    case 'startAt_ASC':
      orderBy.startAt = 'asc'
      break
    case 'startAt_DESC':
      orderBy.startAt = 'desc'
      break
    case 'title_ASC':
      orderBy.title = 'asc'
      break
    case 'title_DESC':
      orderBy.title = 'desc'
      break
    case 'createdAt_ASC':
      orderBy.createdAt = 'asc'
      break
    case 'createdAt_DESC':
      orderBy.createdAt = 'desc'
      break
    default:
      orderBy.startAt = 'asc'
  }

  const [events, totalCount] = await Promise.all([
    prisma.event.findMany({
      where: where.AND.length > 0 ? where : {},
      skip,
      take,
      orderBy,
      include: {
        faculty: true,
        category: true,
        images: true,
      },
    }),
    prisma.event.count({
      where: where.AND.length > 0 ? where : {},
    }),
  ])

  const totalPages = Math.ceil(totalCount / take)

  return {
    events,
    pagination: {
      page: parseInt(page),
      pageSize: take,
      totalCount,
      totalPages,
    },
  }
}

export async function getEventBySlug(slug: string) {
  const event = await prisma.event.findUnique({
    where: { slug },
    include: {
      faculty: true,
      category: true,
      images: true,
    },
  })

  if (!event || event.status !== 'PUBLISHED') {
    return null
  }

  return event
}

export async function createEvent(data: EventFormData, createdByAdminId: string) {
  const { startAt, endAt, facultyId, categoryId, createdByAdminId: _cId, ...rest } = data

  const slug = (rest as any).slug || generateSlug(rest.title)

  const event = await prisma.event.create({
    data: {
      ...rest,
      slug,
      startAt: new Date(startAt),
      endAt: new Date(endAt),
      faculty: { connect: { id: facultyId } },
      category: { connect: { id: categoryId } },
      createdByAdmin: { connect: { id: createdByAdminId } },
      updatedByAdmin: { connect: { id: createdByAdminId } },
    },
    include: {
      faculty: true,
      category: true,
      images: true,
    },
  })

  return event
}

export async function updateEvent(eventId: string, data: Partial<EventFormData>, updatedByAdminId: string) {
  const { startAt, endAt, facultyId, categoryId, createdByAdminId: _cId, ...rest } = data

  const event = await prisma.event.update({
    where: { id: eventId },
    data: {
      ...rest,
      updatedByAdmin: { connect: { id: updatedByAdminId } },
      ...(facultyId && { faculty: { connect: { id: facultyId } } }),
      ...(categoryId && { category: { connect: { id: categoryId } } }),
      ...(startAt && { startAt: new Date(startAt) }),
      ...(endAt && { endAt: new Date(endAt) }),
    },
    include: {
      faculty: true,
      category: true,
      images: true,
    },
  })

  return event
}

export async function publishEvent(eventId: string, updatedByAdminId: string) {
  const event = await prisma.event.update({
    where: { id: eventId },
    data: {
      status: 'PUBLISHED',
      publishedAt: new Date(),
      updatedByAdmin: { connect: { id: updatedByAdminId } },
    },
    include: {
      faculty: true,
      category: true,
      images: true,
    },
  })

  return event
}

export async function unpublishEvent(eventId: string, updatedByAdminId: string) {
  const event = await prisma.event.update({
    where: { id: eventId },
    data: {
      status: 'DRAFT',
      updatedByAdmin: { connect: { id: updatedByAdminId } },
    },
    include: {
      faculty: true,
      category: true,
      images: true,
    },
  })

  return event
}

export async function deleteEvent(eventId: string) {
  return await prisma.event.delete({
    where: { id: eventId },
  })
}

export async function getEventById(eventId: string) {
  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      faculty: true,
      category: true,
      images: true,
      createdByAdmin: true,
      updatedByAdmin: true,
    },
  })

  return event
}

export async function getDashboardStats() {
  const [totalEvents, publishedEvents, draftEvents, totalAdmins, totalFaculties, totalCategories] = await Promise.all([
    prisma.event.count(),
    prisma.event.count({ where: { status: 'PUBLISHED' } }),
    prisma.event.count({ where: { status: 'DRAFT' } }),
    prisma.admin.count(),
    prisma.faculty.count(),
    prisma.category.count(),
  ])

  return {
    totalEvents,
    publishedEvents,
    draftEvents,
    totalAdmins,
    totalFaculties,
    totalCategories,
  }
}
