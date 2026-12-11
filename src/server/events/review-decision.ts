import type { PrismaClient } from '@prisma/client'
import { z } from 'zod'

export const approveEventSchema = z.object({
  reviewNote: z.string().trim().optional().transform((note) => note || null),
}).strict()

export const rejectEventSchema = z.object({
  reviewNote: z.string().trim().min(1, 'ملاحظة الرفض مطلوبة'),
}).strict()

export async function applyReviewDecision(
  prisma: PrismaClient,
  input: {
    eventId: string
    reviewerId: string
    decision: 'approve' | 'reject'
    reviewNote: string | null
  },
) {
  const now = new Date()

  if (input.decision === 'approve') {
    return prisma.event.updateMany({
      where: { id: input.eventId, status: 'PENDING' },
      data: {
        status: 'PUBLISHED',
        publishedAt: now,
        reviewedAt: now,
        reviewedById: input.reviewerId,
        reviewNote: input.reviewNote,
      },
    })
  }

  return prisma.event.updateMany({
    where: { id: input.eventId, status: 'PENDING' },
    data: {
      status: 'REJECTED',
      reviewedAt: now,
      reviewedById: input.reviewerId,
      reviewNote: input.reviewNote,
    },
  })
}
