import { NextRequest, NextResponse } from 'next/server'
import { AuthError, facultyScope, requireActor } from '@/server/auth/actor'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

const privateHeaders = {
  'Cache-Control': 'private, no-store',
}

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const actor = await requireActor(['FACULTY_OFFICER'])

    if (!actor.facultyId) {
      throw new AuthError(403, 'غير مسموح')
    }

    const facultyId = actor.facultyId
    const { id } = await params
    const result = await prisma.event.updateMany({
      where: { id, facultyId, status: 'DRAFT' },
      data: { status: 'PENDING', submittedAt: new Date() },
    })

    if (result.count === 0) {
      const currentEvent = await prisma.event.findFirst({
        where: { AND: [{ id }, facultyScope(actor)] },
        select: { status: true },
      })

      if (!currentEvent) {
        return NextResponse.json(
          { error: { code: 'NOT_FOUND', message: 'Event not found' } },
          { status: 404, headers: privateHeaders },
        )
      }

      return NextResponse.json(
        { error: { code: 'CONFLICT', message: 'لا يمكن إرسال فعالية لم تعد مسودة' } },
        { status: 409, headers: privateHeaders },
      )
    }

    return NextResponse.json(
      { success: true },
      { status: 200, headers: privateHeaders },
    )
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json(
        { error: { code: error.status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN', message: error.message } },
        { status: error.status, headers: privateHeaders },
      )
    }

    console.error('Error submitting event:', error)
    return NextResponse.json(
      { error: { code: 'INTERNAL_SERVER_ERROR', message: 'Failed to submit event' } },
      { status: 500, headers: privateHeaders },
    )
  }
}
