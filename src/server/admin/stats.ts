import 'server-only'

import { getCairoDayRange } from '@/lib/dates'
import { prisma } from '@/lib/prisma'
import { facultyScope, type Actor } from '@/server/auth/actor'

export async function loadAdminStats(actor: Actor) {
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

  return {
    total: totalEvents,
    published: publishedEvents,
    draft: draftEvents,
    today: todayEvents,
  }
}
