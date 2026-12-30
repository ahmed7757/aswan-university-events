import { NextRequest, NextResponse } from 'next/server'
import { AuthError, facultyScope, requireActor } from '@/server/auth/actor'
import { prisma } from '@/lib/prisma'
import { eventCreateSchema, eventFilterSchema } from '@/lib/validation/schemas'
import { generateSlug } from '@/lib/utils'
import { parseCairoDateTimeLocal } from '@/lib/dates'
import { buildEventOrderBy, buildEventWhere } from '@/server/events/query'
import { verifyCoverReceipt } from '@/server/uploads/cover-receipt'
import { handleAdminRouteError } from '@/server/http/errors'

export async function POST(request: NextRequest) {
  try {
    const actor = await requireActor(['PLATFORM_ADMIN', 'FACULTY_OFFICER'])
    if (actor.role === 'FACULTY_OFFICER' && !actor.facultyId) {
      throw new AuthError(403, 'غير مسموح')
    }

    const body = await request.json()
    const validatedData = eventCreateSchema.parse(body)

    const targetFacultyId = actor.role === 'FACULTY_OFFICER' ? actor.facultyId : validatedData.facultyId
    if (actor.role === 'FACULTY_OFFICER' && validatedData.facultyId !== actor.facultyId) {
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid event data',
            fields: { facultyId: 'كلية غير مسموحة' },
          },
        },
        { status: 400 }
      )
    }

    const category = await prisma.category.findUnique({
      where: { id: validatedData.categoryId },
      select: { id: true },
    })

    if (!category) {
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid event data',
            fields: { categoryId: 'نوع فعالية غير صالح' },
          },
        },
        { status: 400 },
      )
    }

    const field = await prisma.communityField.findUnique({
      where: { id: validatedData.fieldId },
      select: { id: true },
    })

    if (!field) {
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid event data',
            fields: { fieldId: 'مجال غير صالح' },
          },
        },
        { status: 400 },
      )
    }

    const coverReceipt = verifyCoverReceipt(validatedData.coverReceipt || '')

    if (!coverReceipt || coverReceipt.userId !== actor.id || coverReceipt.facultyId !== targetFacultyId) {
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid event data',
            fields: { coverReceipt: 'إيصال الصورة غير صالح أو منتهي' },
          },
        },
        { status: 400 },
      )
    }

    const slug = validatedData.slug || generateSlug(validatedData.title)

    const event = await prisma.event.create({
      data: {
        title: validatedData.title,
        slug,
        description: validatedData.description,
        summary: validatedData.summary,
        faculty: { connect: { id: targetFacultyId } },
        category: { connect: { id: validatedData.categoryId } },
        field: { connect: { id: validatedData.fieldId } },
        organizer: validatedData.organizer,
        format: validatedData.format,
        startAt: parseCairoDateTimeLocal(validatedData.startAt),
        endAt: parseCairoDateTimeLocal(validatedData.endAt),
        venue: validatedData.venue,
        onlineUrl: validatedData.onlineUrl,
        coverImageUrl: coverReceipt.url,
        coverImagePublicId: coverReceipt.publicId,
        registrationUrl: validatedData.registrationUrl,
        status: 'DRAFT',
        createdBy: { connect: { id: actor.id } },
        updatedBy: { connect: { id: actor.id } },
      },
      include: {
        faculty: true,
        category: true,
        field: true,
        images: true,
        createdBy: true,
        updatedBy: true,
      },
    })

    return NextResponse.json(event, { status: 201 })
  } catch (error) {
    return handleAdminRouteError(error, {
      logMessage: 'Error creating event:',
      validation: { message: 'Invalid event data' },
      rethrowPrerenderInterruption: true,
      unexpected: { code: 'INTERNAL_SERVER_ERROR', message: 'Failed to create event', status: 500 },
    })
  }
}

export async function GET(request: NextRequest) {
  try {
    const actor = await requireActor()

    const searchParams = request.nextUrl.searchParams

    const filterData = {
      title: searchParams.get('title') || undefined,
      faculty: searchParams.get('faculty') || undefined,
      category: searchParams.get('category') || undefined,
      status: searchParams.get('status') || undefined,
      startDate: searchParams.get('startDate') || undefined,
      endDate: searchParams.get('endDate') || undefined,
      page: searchParams.get('page') || '1',
      pageSize: searchParams.get('pageSize') || '10',
      sort: searchParams.get('sort') || 'startAt_ASC',
    }

    const validatedFilter = eventFilterSchema.parse(filterData)

    const where = {
      AND: [buildEventWhere(validatedFilter), facultyScope(actor)],
    }

    const pageNum = parseInt(validatedFilter.page || '1') || 1
    const pageSizeNum = parseInt(validatedFilter.pageSize || '10') || 10
    const skip = (pageNum - 1) * pageSizeNum
    const take = pageSizeNum

    const orderBy = buildEventOrderBy(validatedFilter.sort)

    const [events, totalCount] = await Promise.all([
      prisma.event.findMany({
        where,
        skip,
        take,
        orderBy,
        include: {
          faculty: true,
          category: true,
          field: true,
          images: true,
          createdBy: {
            select: {
              id: true,
              email: true,
            },
          },
          updatedBy: {
            select: {
              id: true,
              email: true,
            },
          },
        },
      }),
      prisma.event.count({
        where,
      }),
    ])

    const totalPages = Math.ceil(totalCount / take)

    return NextResponse.json({
      events,
      pagination: {
        page: pageNum,
        pageSize: take,
        totalCount,
        totalPages,
      },
    })
  } catch (error) {
    return handleAdminRouteError(error, {
      logMessage: 'Error fetching events:',
      validation: { message: 'Invalid filter parameters' },
      rethrowPrerenderInterruption: true,
      unexpected: { code: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch events', status: 500 },
    })
  }
}
