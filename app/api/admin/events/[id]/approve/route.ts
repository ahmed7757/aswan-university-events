import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { AuthError, requireActor } from '@/server/auth/actor'
import { prisma } from '@/lib/prisma'
import { applyReviewDecision, approveEventSchema } from '@/server/events/review-decision'

export const dynamic = 'force-dynamic'

const privateHeaders = { 'Cache-Control': 'private, no-store' }

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const actor = await requireActor(['SECTOR_OFFICER'])
    const { id } = await params
    const body = await request.json().catch(() => ({}))
    const parsed = approveEventSchema.parse(body)
    const result = await applyReviewDecision(prisma, {
      eventId: id,
      reviewerId: actor.id,
      decision: 'approve',
      reviewNote: parsed.reviewNote,
    })

    if (result.count === 0) {
      const currentEvent = await prisma.event.findUnique({ where: { id }, select: { status: true } })
      return NextResponse.json(
        { error: { code: currentEvent ? 'CONFLICT' : 'NOT_FOUND', message: currentEvent ? 'لا يمكن اعتماد فعالية لم تعد قيد المراجعة' : 'Event not found' } },
        { status: currentEvent ? 409 : 404, headers: privateHeaders },
      )
    }

    return NextResponse.json({ success: true }, { headers: privateHeaders })
  } catch (error) {
    if (error instanceof AuthError) {
      return NextResponse.json({ error: { code: error.status === 401 ? 'UNAUTHORIZED' : 'FORBIDDEN', message: error.message } }, { status: error.status, headers: privateHeaders })
    }
    if (error instanceof z.ZodError) {
      return NextResponse.json({ error: { code: 'VALIDATION_ERROR', message: 'Invalid review data', fields: error.issues.reduce<Record<string, string>>((fields, issue) => { fields[issue.path.join('.') || 'reviewNote'] = issue.message; return fields }, {}) } }, { status: 400, headers: privateHeaders })
    }
    console.error('Error approving event:', error)
    return NextResponse.json({ error: { code: 'INTERNAL_SERVER_ERROR', message: 'Failed to approve event' } }, { status: 500, headers: privateHeaders })
  }
}
