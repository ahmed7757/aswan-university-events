"use server"

import { prisma } from '@/lib/prisma'
import { EventFormData } from '../types/event.types'
import { EventFilter } from '../types/event.types'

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
    where.AND.push({\n      startAt: {\n        gte: new Date(startDate),\n      },\n    })\n  }\n\n  if (endDate) {\n    where.AND.push({\n      endAt: {\n        lte: new Date(endDate),\n      },\n    })\n  }\n
  const orderBy: any = {}
  switch (sort) {\n    case 'startAt_ASC':\n      orderBy.startAt = 'asc'\n      break\n    case 'startAt_DESC':\n      orderBy.startAt = 'desc'\n      break\n    case 'title_ASC':\n      orderBy.title = 'asc'\n      break\n    case 'title_DESC':\n      orderBy.title = 'desc'\n      break\n    case 'createdAt_ASC':\n      orderBy.createdAt = 'asc'\n      break\n    case 'createdAt_DESC':\n      orderBy.createdAt = 'desc'\n      break\n    default:\n      orderBy.startAt = 'asc'\n  }\n
  const [events, totalCount] = await Promise.all([\n    prisma.event.findMany({
      where:\n        where.AND.length > 0 ? where : {},\n      skip,\n      take,\n      orderBy,\n      include: {\n        faculty: true,\n        category: true,\n        images: true,\n      },\n    }),\n    prisma.event.count({
      where:\n        where.AND.length > 0 ? where : {},\n    }),\n  ])\n
  const totalPages = Math.ceil(totalCount / take)\n
  return {\n    events,\n    pagination: {\n      page: parseInt(page),\n      pageSize: take,\n      totalCount,\n      totalPages,\n    },\n  }\n}

export async function getEventBySlug(slug: string) {\n  const event = await prisma.event.findUnique({
    where: { slug },\n    include: {\n      faculty: true,\n      category: true,\n      images: true,\n    },\n  })\n
  if (!event || event.status !== 'PUBLISHED') {\n    return null\n  }\n\n  return event\n}

export async function createEvent(data: EventFormData, createdByAdminId: string) {\n  const { startAt, endAt, ...rest } = data\n
  const event = await prisma.event.create({
    data: {\n      ...rest,\n      startAt: new Date(startAt),\n      endAt: new Date(endAt),\n      faculty: { connect: { id: rest.facultyId } },\n      category: { connect: { id: rest.categoryId } },\n      createdByAdmin: { connect: { id: createdByAdminId } },\n      updatedByAdmin: { connect: { id: createdByAdminId } },\n    },\n    include: {\n      faculty: true,\n      category: true,\n      images: true,\n    },\n  })\n
  return event\n}

export async function updateEvent(eventId: string, data: Partial<EventFormData>, updatedByAdminId: string) {\n  const event = await prisma.event.update({
    where: { id: eventId },\n    data: {\n      ...data,\n      updatedByAdmin: { connect: { id: updatedByAdminId } },\n      ...(data.startAt && { startAt: new Date(data.startAt) }),\n      ...(data.endAt && { endAt: new Date(data.endAt) }),\n    },\n    include: {\n      faculty: true,\n      category: true,\n      images: true,\n    },\n  })\n\n  return event\n}

export async function publishEvent(eventId: string, updatedByAdminId: string) {\n  const event = await prisma.event.update({
    where: { id: eventId },\n    data: {\n      status: 'PUBLISHED',\n      publishedAt: new Date(),\n      updatedByAdmin: { connect: { id: updatedByAdminId } },\n    },\n    include: {\n      faculty: true,\n      category: true,\n      images: true,\n    },\n  })\n\n  return event\n}

export async function unpublishEvent(eventId: string, updatedByAdminId: string) {\n  const event = await prisma.event.update({
    where: { id: eventId },\n    data: {\n      status: 'DRAFT',\n      updatedByAdmin: { connect: { id: updatedByAdminId } },\n    },\n    include: {\n      faculty: true,\n      category: true,\n      images: true,\n    },\n  })\n\n  return event\n}

export async function deleteEvent(eventId: string) {\n  return await prisma.event.delete({
    where: { id: eventId },\n  })\n}

export async function getEventById(eventId: string) {\n  const event = await prisma.event.findUnique({
    where: { id: eventId },\n    include: {\n      faculty: true,\n      category: true,\n      images: true,\n      createdByAdmin: true,\n      updatedByAdmin: true,\n    },\n  })\n\n  return event\n}

export async function getDashboardStats() {\n  const [totalEvents, publishedEvents, draftEvents, totalAdmins, totalFaculties, totalCategories] = await Promise.all([\n    prisma.event.count(),\n    prisma.event.count({ where: { status: 'PUBLISHED' } }),\n    prisma.event.count({ where: { status: 'DRAFT' } }),\n    prisma.admin.count(),\n    prisma.faculty.count(),\n    prisma.category.count(),\n  ])\n
  return {\n    totalEvents,\n    publishedEvents,\n    draftEvents,\n    totalAdmins,\n    totalFaculties,\n    totalCategories,\n  }\n}