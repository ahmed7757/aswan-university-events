import { NextRequest, NextResponse } from 'next/server'
import { AuthError, facultyScope, requireActor } from '@/server/auth/actor'
import { prisma } from '@/lib/prisma'
import { eventCreateSchema, eventEditSchema } from '@/lib/validation/schemas'
import { z } from 'zod'

export const dynamic = 'force-dynamic'

const privateHeaders = {
  'Cache-Control': 'private, no-store',
}

class DeleteConditionFailed extends Error {}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const actor = await requireActor()
    const { id } = await params

    const event = await prisma.event.findFirst({
      where: {
        AND: [
          { id },
          facultyScope(actor),
        ],
      },
      select: {
        id: true,
        title: true,
        description: true,
        slug: true,
        startAt: true,
        endAt: true,
        format: true,
        venue: true,
        onlineUrl: true,
        organizer: true,
        summary: true,
        facultyId: true,
        categoryId: true,
        coverImageUrl: true,
        coverImagePublicId: true,
        registrationUrl: true,
        status: true,
        createdAt: true,
        updatedAt: true,
        publishedAt: true,
        faculty: true,
        category: true,
        images: true,
      },
    })

    if (!event) {
      return NextResponse.json(
        {
          error: {
            code: 'NOT_FOUND',
            message: 'Event not found',
          },
        },
        { status: 404, headers: privateHeaders },
      )
    }

    return NextResponse.json(event, { headers: privateHeaders })
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        {
          error: {
            code: error.status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN',
            message: error.message,
          },
        },
        { status: error.status, headers: privateHeaders },
      )
    }

    console.error('Error fetching event:', error)
    return NextResponse.json(
      {
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch event',
        },
      },
      { status: 500, headers: privateHeaders },
    )
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const actor = await requireActor(['FACULTY_OFFICER'])

    if (!actor.facultyId) {
      throw new AuthError(403, 'غير مسموح')
    }

    const { id } = await params
    const existingEvent = await prisma.event.findFirst({
      where: { AND: [{ id }, facultyScope(actor)] },
      select: {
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
        registrationUrl: true,
        coverImageUrl: true,
        coverImagePublicId: true,
        facultyId: true,
        categoryId: true,
        status: true,
      },
    })

    if (!existingEvent) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Event not found' } },
        { status: 404, headers: privateHeaders },
      )
    }

    if (existingEvent.status !== 'DRAFT' && existingEvent.status !== 'REJECTED') {
      return NextResponse.json(
        { error: { code: 'CONFLICT', message: 'لا يمكن تعديل فعالية لم تعد مسودة' } },
        { status: 409, headers: privateHeaders },
      )
    }

    const body = await request.json() as Record<string, unknown>
    const protectedFields = [
      'id', 'facultyId', 'status', 'slug', 'coverImageUrl', 'coverImagePublicId',
      'coverReceipt', 'reviewedAt', 'reviewedBy', 'reviewedById', 'reviewNote',
      'submittedAt', 'publishedAt', 'createdBy', 'createdById', 'createdAt', 'updatedAt',
    ]
    const protectedField = protectedFields.find(field => Object.prototype.hasOwnProperty.call(body, field))

    if (protectedField) {
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid event data',
            fields: { [protectedField]: 'هذا الحقل غير قابل للتعديل' },
          },
        },
        { status: 400, headers: privateHeaders },
      )
    }

    const parsed = eventEditSchema.parse(body)
    const categoryId = parsed.categoryId ?? existingEvent.categoryId
    const category = await prisma.category.findUnique({ where: { id: categoryId }, select: { id: true } })

    if (!category) {
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid event data',
            fields: { categoryId: 'فئة غير صالحة' },
          },
        },
        { status: 400, headers: privateHeaders },
      )
    }

    const merged = {
      title: parsed.title ?? existingEvent.title,
      description: parsed.description ?? existingEvent.description,
      summary: parsed.summary === '' ? undefined : (parsed.summary ?? existingEvent.summary ?? undefined),
      facultyId: existingEvent.facultyId,
      categoryId,
      organizer: parsed.organizer === '' ? undefined : (parsed.organizer ?? existingEvent.organizer ?? undefined),
      format: parsed.format ?? existingEvent.format,
      startAt: parsed.startAt ?? existingEvent.startAt.toISOString(),
      endAt: parsed.endAt ?? existingEvent.endAt.toISOString(),
      venue: parsed.venue === '' ? undefined : (parsed.venue ?? existingEvent.venue ?? undefined),
      onlineUrl: parsed.onlineUrl === '' ? undefined : (parsed.onlineUrl ?? existingEvent.onlineUrl ?? undefined),
      coverImageUrl: existingEvent.coverImageUrl,
      coverImagePublicId: existingEvent.coverImagePublicId,
      registrationUrl: parsed.registrationUrl === '' ? undefined : (parsed.registrationUrl ?? existingEvent.registrationUrl ?? undefined),
      status: 'DRAFT' as const,
    }
    const validated = eventCreateSchema.parse({ ...merged, coverReceipt: undefined })

    const updateResult = await prisma.event.updateMany({
      where: { id, facultyId: actor.facultyId, status: { in: ['DRAFT', 'REJECTED'] } },
      data: {
        title: validated.title,
        description: validated.description,
        summary: validated.summary,
        categoryId: validated.categoryId,
        organizer: validated.organizer,
        format: validated.format,
        startAt: new Date(validated.startAt),
        endAt: new Date(validated.endAt),
        venue: validated.venue,
        onlineUrl: validated.onlineUrl,
        registrationUrl: validated.registrationUrl,
        ...(existingEvent.status === 'REJECTED' ? { status: 'DRAFT' as const } : {}),
        updatedById: actor.id,
      },
    })

    if (updateResult.count === 0) {
      const currentEvent = await prisma.event.findFirst({ where: { AND: [{ id }, facultyScope(actor)] }, select: { status: true } })

      if (!currentEvent) {
        return NextResponse.json(
          { error: { code: 'NOT_FOUND', message: 'Event not found' } },
          { status: 404, headers: privateHeaders },
        )
      }

      return NextResponse.json(
        { error: { code: 'CONFLICT', message: 'لا يمكن تعديل فعالية لم تعد مسودة' } },
        { status: 409, headers: privateHeaders },
      )
    }

    const updatedEvent = await prisma.event.findFirst({
      where: { AND: [{ id }, facultyScope(actor)] },
      include: { faculty: true, category: true, images: true },
    })

    return NextResponse.json(updatedEvent, { headers: privateHeaders })
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { error: { code: error.status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN', message: error.message } },
        { status: error.status, headers: privateHeaders },
      )
    }

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid event data',
            fields: error.issues.reduce<Record<string, string>>((acc, issue) => {
              acc[issue.path.join('.')] = issue.message
              return acc
            }, {}),
          },
        },
        { status: 400, headers: privateHeaders },
      )
    }

    console.error('Error updating event:', error)
    return NextResponse.json(
      { error: { code: 'INTERNAL_SERVER_ERROR', message: 'Failed to update event' } },
      { status: 500, headers: privateHeaders },
    )
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const actor = await requireActor(['FACULTY_OFFICER'])

    if (!actor.facultyId) {
      throw new AuthError(403, 'غير مسموح')
    }

    const facultyId = actor.facultyId

    const { id } = await params
    const existingEvent = await prisma.event.findFirst({
      where: { AND: [{ id }, facultyScope(actor)] },
      select: { id: true, status: true },
    })

    if (!existingEvent) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Event not found' } },
        { status: 404, headers: privateHeaders },
      )
    }

    if (existingEvent.status !== 'DRAFT') {
      return NextResponse.json(
        { error: { code: 'CONFLICT', message: 'لا يمكن حذف فعالية لم تعد مسودة' } },
        { status: 409, headers: privateHeaders },
      )
    }

    try {
      await prisma.$transaction(async (transaction) => {
        const eligibleEvent = await transaction.event.findFirst({
          where: { id, facultyId, status: 'DRAFT' },
          select: { id: true },
        })

        if (!eligibleEvent) {
          throw new DeleteConditionFailed()
        }

        await transaction.eventImage.deleteMany({ where: { eventId: eligibleEvent.id } })

        const deleted = await transaction.event.deleteMany({
          where: { id: eligibleEvent.id, facultyId, status: 'DRAFT' },
        })

        if (deleted.count !== 1) {
          throw new DeleteConditionFailed()
        }
      })
    } catch (error) {
      if (!(error instanceof DeleteConditionFailed)) {
        throw error
      }

      const currentEvent = await prisma.event.findFirst({
        where: { AND: [{ id }, facultyScope(actor)] },
        select: { status: true },
      })

      if (!currentEvent) {
        return NextResponse.json(
          { error: { code: 'NOT_FOUND', message: 'Event not found' } },
          { status: 404, headers: privateHeaders },
        )
      }

      return NextResponse.json(
        { error: { code: 'CONFLICT', message: 'لا يمكن حذف فعالية لم تعد مسودة' } },
        { status: 409, headers: privateHeaders },
      )
    }

    return new NextResponse(null, { status: 204, headers: privateHeaders })
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { error: { code: error.status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN', message: error.message } },
        { status: error.status, headers: privateHeaders },
      )
    }

    console.error('Error deleting event:', error)
    return NextResponse.json(
      { error: { code: 'INTERNAL_SERVER_ERROR', message: 'Failed to delete event' } },
      { status: 500, headers: privateHeaders },
    )
  }
}
