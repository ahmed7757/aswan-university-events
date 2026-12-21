import { NextRequest, NextResponse, connection } from 'next/server'
import { facultyScope, requireActor } from '@/server/auth/actor'
import { handleAdminRouteError } from '@/server/http/errors'
import { prisma } from '@/lib/prisma'
import { getCairoDayRange } from '@/lib/dates'

export async function GET(request: NextRequest) {
  await connection()
  try {
    const actor = await requireActor()
    const scope = facultyScope(actor)

    const today = getCairoDayRange()

    const [totalEvents, publishedEvents, draftEvents, todayEvents] = await Promise.all([
      prisma.event.count({ where: scope }),
      prisma.event.count({ where: { AND: [scope, { status: 'PUBLISHED' }] } }),
      prisma.event.count({ where: { AND: [scope, { status: 'DRAFT' }] } }),
      prisma.event.count({
        where: { AND: [scope, {
          startAt: {
            gte: today.gte,
            lt: today.lt,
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
    return handleAdminRouteError(error, {
      logMessage: 'Error fetching stats:',
      unexpected: { code: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch stats', status: 500 },
    })
  }
}
