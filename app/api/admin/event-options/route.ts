import { NextResponse } from 'next/server'
import { AuthError, requireActor } from '@/server/auth/actor'
import { prisma } from '@/lib/prisma'
import { handleAdminRouteError } from '@/server/http/errors'

export const dynamic = 'force-dynamic'

const privateHeaders = {
  'Cache-Control': 'private, no-store',
}

export async function GET() {
  try {
    const actor = await requireActor(['FACULTY_OFFICER'])

    if (!actor.facultyId) {
      throw new AuthError(403, 'غير مسموح')
    }

    const [faculty, categories] = await Promise.all([
      prisma.faculty.findUnique({
        where: { id: actor.facultyId },
        select: { id: true, name: true, slug: true },
      }),
      prisma.category.findMany({
        orderBy: { name: 'asc' },
        select: { id: true, name: true, slug: true },
      }),
    ])

    if (!faculty) {
      throw new AuthError(403, 'غير مسموح')
    }

    return NextResponse.json(
      { faculty, categories },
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
