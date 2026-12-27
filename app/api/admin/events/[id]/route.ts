import { NextRequest, NextResponse } from 'next/server'
import { AuthError, facultyScope, requireActor } from '@/server/auth/actor'
import { prisma } from '@/lib/prisma'
import { eventCreateSchema, eventEditSchema } from '@/lib/validation/schemas'
import { handleAdminRouteError } from '@/server/http/errors'
import { loadAdminEventForActor } from '@/server/admin/admin-event'
import { parseCairoDateTimeLocal } from '@/lib/dates'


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

    const event = await loadAdminEventForActor(actor, id)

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
    return handleAdminRouteError(error, {
      headers: privateHeaders,
      logMessage: 'Error fetching event:',
      unexpected: { code: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch event', status: 500 },
    })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const actor = await requireActor(['PLATFORM_ADMIN', 'FACULTY_OFFICER'])

    if (actor.role === 'FACULTY_OFFICER' && !actor.facultyId) {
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
        fieldId: true,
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
            fields: { categoryId: 'نوع فعالية غير صالح' },
          },
        },
        { status: 400, headers: privateHeaders },
      )
    }

    const fieldId = parsed.fieldId ?? existingEvent.fieldId
    const field = await prisma.communityField.findUnique({ where: { id: fieldId }, select: { id: true } })

    if (!field) {
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid event data',
            fields: { fieldId: 'مجال غير صالح' },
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
      fieldId,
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
      where: { id, ...facultyScope(actor), status: { in: ['DRAFT', 'REJECTED'] } },
      data: {
        title: validated.title,
        description: validated.description,
        summary: validated.summary,
        categoryId: validated.categoryId,
        fieldId: validated.fieldId,
        organizer: validated.organizer,
        format: validated.format,
        startAt: parseCairoDateTimeLocal(validated.startAt),
        endAt: parseCairoDateTimeLocal(validated.endAt),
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
      include: { faculty: true, category: true, field: true, images: true },
    })

    return NextResponse.json(updatedEvent, { headers: privateHeaders })
  } catch (error) {
    return handleAdminRouteError(error, {
      headers: privateHeaders,
      logMessage: 'Error updating event:',
      validation: { message: 'Invalid event data' },
      unexpected: { code: 'INTERNAL_SERVER_ERROR', message: 'Failed to update event', status: 500 },
    })
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const actor = await requireActor(['PLATFORM_ADMIN', 'FACULTY_OFFICER'])

    if (actor.role === 'FACULTY_OFFICER' && !actor.facultyId) {
      throw new AuthError(403, 'غير مسموح')
    }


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
          where: { id, ...facultyScope(actor), status: 'DRAFT' },
          select: { id: true },
        })

        if (!eligibleEvent) {
          throw new DeleteConditionFailed()
        }

        await transaction.eventImage.deleteMany({ where: { eventId: eligibleEvent.id } })

        const deleted = await transaction.event.deleteMany({
          where: { id: eligibleEvent.id, ...facultyScope(actor), status: 'DRAFT' },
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
    return handleAdminRouteError(error, {
      headers: privateHeaders,
      logMessage: 'Error deleting event:',
      unexpected: { code: 'INTERNAL_SERVER_ERROR', message: 'Failed to delete event', status: 500 },
    })
  }
}
