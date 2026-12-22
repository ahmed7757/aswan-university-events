import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { publicEventFilterSchema } from '@/lib/validation/schemas'
import { isNextPrerenderInterruption } from '@/lib/next-utils'
import { buildEventOrderBy, buildEventWhere, publicEventSelect, publishedOnlyWhere } from '@/server/events/query'
import type { Prisma } from '@prisma/client'
import { z } from 'zod'
import { logger } from '@/lib/logger'

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams

    const filterData = {
      title: searchParams.get('title') || undefined,
      faculty: searchParams.get('faculty') || undefined,
      category: searchParams.get('category') || undefined,
      startDate: searchParams.get('startDate') || undefined,
      endDate: searchParams.get('endDate') || undefined,
      page: searchParams.get('page') || '1',
      pageSize: searchParams.get('pageSize') || '10',
      sort: searchParams.get('sort') || 'startAt_ASC',
    }

    const validatedFilter = publicEventFilterSchema.parse(filterData)

    const where: Prisma.EventWhereInput = {
      AND: [
        publishedOnlyWhere,
        buildEventWhere(validatedFilter),
      ],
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
        select: publicEventSelect,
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
    if (isNextPrerenderInterruption(error)) {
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

    logger.error('public-events-api', 'Error fetching events', error)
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
