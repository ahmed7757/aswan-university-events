"use server"

import { prisma } from '@/lib/prisma'
import type { EventFormData, EventFilter } from '../types/event.types'
import { generateSlug } from '@/lib/utils'
import { buildEventOrderBy, buildEventWhere } from './event-query'

export async function getEvents(filter: EventFilter = {}) {
  const { page = '1', pageSize = '10' } = filter

  const skip = (parseInt(page) - 1) * parseInt(pageSize)
  const take = parseInt(pageSize)
  const where = buildEventWhere(filter)
  const orderBy = buildEventOrderBy(filter.sort)

  const [events, totalCount] = await Promise.all([
    prisma.event.findMany({
      where,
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
      where,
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
  const { startAt, endAt, facultyId, categoryId, ...rest } = data

  const slug = generateSlug(rest.title)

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
  const { startAt, endAt, facultyId, categoryId, ...rest } = data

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
