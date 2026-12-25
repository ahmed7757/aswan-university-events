import { NextResponse, connection } from 'next/server'
import { loadEventOptions } from '@/server/admin/event-options'
import { requireActor } from '@/server/auth/actor'
import { handleAdminRouteError } from '@/server/http/errors'


const privateHeaders = {
  'Cache-Control': 'private, no-store',
}

export async function GET() {
  await connection()
  try {
    const actor = await requireActor(['PLATFORM_ADMIN', 'FACULTY_OFFICER'])
    const options = await loadEventOptions(actor)

    return NextResponse.json(
      options,
      { headers: privateHeaders },
    )
  } catch (error) {
    return handleAdminRouteError(error, {
      headers: privateHeaders,
      logMessage: 'Error fetching event options:',
      unexpected: { code: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch event options', status: 500 },
    })
  }
}
