import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { publicEventSelect, publishedOnlyWhere } from '@/server/events/query'
import { logger } from '@/lib/logger'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await params

    const event = await prisma.event.findFirst({
      where: {
        slug,
        ...publishedOnlyWhere,
      },
      select: publicEventSelect,
    })

    if (!event) {
      return NextResponse.json(
        {
          error: {
            code: 'NOT_FOUND',
            message: 'Event not found',
          },
        },
        { status: 404 }
      )
    }

    return NextResponse.json(event)
  } catch (error) {
    logger.error('public-event-api', 'Error fetching event', error)
    return NextResponse.json(
      {
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch event',
        },
      },
      { status: 500 }
    )
  }
}
