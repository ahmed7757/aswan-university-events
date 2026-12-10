import { NextRequest, NextResponse } from 'next/server'
import { AuthError, facultyScope, requireActor } from '@/server/auth/actor'
import { prisma } from '@/lib/prisma'

export async function GET(request: NextRequest) {
  try {
    const actor = await requireActor()
    const scope = facultyScope(actor)

    const now = new Date()
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)

    const [totalEvents, publishedEvents, draftEvents, todayEvents] = await Promise.all([
      prisma.event.count({ where: scope }),
      prisma.event.count({ where: { AND: [scope, { status: 'PUBLISHED' }] } }),
      prisma.event.count({ where: { AND: [scope, { status: 'DRAFT' }] } }),
      prisma.event.count({
        where: { AND: [scope, {
          startAt: {
            gte: startOfDay,
            lt: endOfDay,
          },
        }] },
      }),
    ])

    return NextResponse.json({
      total: totalEvents,
      published: publishedEvents,
      draft: draftEvents,
      today: todayEvents,
    })
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        {
          error: {
            code: error.status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN',
            message: error.message,
          },
        },
        { status: error.status }
      )
    }
    console.error('Error fetching stats:', error)
    return NextResponse.json(
      {
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch stats',
        },
      },
      { status: 500 }
    )
  }
}
