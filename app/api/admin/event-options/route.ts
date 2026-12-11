import { NextResponse } from 'next/server'
import { AuthError, requireActor } from '@/server/auth/actor'
import { prisma } from '@/lib/prisma'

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
    if (error instanceof AuthError) {
      return NextResponse.json(
        {
          error: {
            code: error.status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN',
            message: error.message,
          },
        },
        { status: error.status, headers: privateHeaders },
      )
    }

    console.error('Error fetching event options:', error)
    return NextResponse.json(
      {
        error: {
          code: 'INTERNAL_SERVER_ERROR',
          message: 'Failed to fetch event options',
        },
      },
      { status: 500, headers: privateHeaders },
    )
  }
}
