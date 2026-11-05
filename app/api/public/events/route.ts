import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { eventFilterSchema } from '@/lib/validation/schemas'
import { z } from 'zod'

export async function GET(request: NextRequest) {
  try {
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

    const where: any = {
      AND: [],
    }

    if (validatedFilter.title) {
      where.AND.push({
        title: {
          contains: validatedFilter.title,
          mode: 'insensitive',
        },
      })
    }

    if (validatedFilter.faculty) {
      where.AND.push({
        faculty: {
          slug: validatedFilter.faculty,
        },
      })
    }

    if (validatedFilter.category) {
      where.AND.push({
        category: {
          slug: validatedFilter.category,
        },
      })
    }

    if (validatedFilter.status) {
      where.AND.push({
        status: validatedFilter.status,
      })
    }

    if (validatedFilter.startDate) {
      where.AND.push({
        startAt: {
          gte: new Date(validatedFilter.startDate),
        },
      })
    }

    if (validatedFilter.endDate) {
      where.AND.push({
        endAt: {
          lte: new Date(validatedFilter.endDate),
        },
      })
    }

    const pageNum = parseInt(validatedFilter.page || '1') || 1
    const pageSizeNum = parseInt(validatedFilter.pageSize || '10') || 10
    const skip = (pageNum - 1) * pageSizeNum
    const take = pageSizeNum

    const orderBy: any = {}
    switch (validatedFilter.sort) {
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
    if ((error as any)?.digest === 'NEXT_PRERENDER_INTERRUPTED' || (error as any)?.message?.includes('bail out of prerendering')) {
      throw error
    }

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Invalid filter parameters',
            fields: error.issues.reduce<Record<string, string>>((acc, issue) => {
              const path = issue.path.join('.')
              acc[path] = issue.message
              return acc
            }, {}),
          },
        },
        { status: 400 }
      )
    }

    console.error('Error fetching events:', error)
    return NextResponse.json(
      {
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch events',
        },
      },
      { status: 500 }
    )
  }
}