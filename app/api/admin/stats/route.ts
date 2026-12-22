import { NextRequest, NextResponse, connection } from 'next/server'
import { loadAdminStats } from '@/server/admin/stats'
import { requireActor } from '@/server/auth/actor'
import { handleAdminRouteError } from '@/server/http/errors'

export async function GET(request: NextRequest) {
  await connection()
  try {
    const actor = await requireActor()
    const stats = await loadAdminStats(actor)

    return NextResponse.json(stats)
  } catch (error) {
    return handleAdminRouteError(error, {
      logMessage: 'Error fetching stats:',
      unexpected: { code: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch stats', status: 500 },
    })
  }
}
