import { revalidateTag } from "next/cache"
import { NextRequest, NextResponse } from 'next/server'
import { requireActor } from '@/server/auth/actor'
import { handleAdminRouteError } from '@/server/http/errors'
import { prisma } from '@/lib/prisma'
import { applyReviewDecision, approveEventSchema } from '@/server/events/review-decision'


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

    // Approve is the only write that changes the published public result
    // set (PENDING -> PUBLISHED); reject/submit/create/PATCH/DELETE only
    // touch PENDING/DRAFT events, so they do not invalidate. Blocking
    // expiry so the event appears on the very next public request.
    // Note: 'use cache' is in-memory per serverless instance by default,
    // so on Vercel a fresh instance starts cold and revalidation only
    // reaches warm instances; cold instances simply render fresh data,
    // which is correct for this app's low write volume, so no custom
    // cache handler is needed.
    revalidateTag('events', { expire: 0 })
    return NextResponse.json({ success: true }, { headers: privateHeaders })
  } catch (error) {
    return handleAdminRouteError(error, {
      headers: privateHeaders,
      logMessage: 'Error approving event:',
      validation: { message: 'Invalid review data', fallbackField: 'reviewNote' },
      unexpected: { code: 'INTERNAL_SERVER_ERROR', message: 'Failed to approve event', status: 500 },
    })
  }
}
