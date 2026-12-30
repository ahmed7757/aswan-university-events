import 'server-only'

import { prisma } from '@/lib/prisma'
import { facultyScope, type Actor } from '@/server/auth/actor'

export async function loadAdminEventForActor(actor: Actor, id: string) {
  return prisma.event.findFirst({
    where: {
      AND: [
        { id },
        facultyScope(actor),
      ],
    },
    select: {
      id: true,
      title: true,
      description: true,
      slug: true,
      startAt: true,
      endAt: true,
      format: true,
      venue: true,
      onlineUrl: true,
      organizer: true,
      summary: true,
      facultyId: true,
      categoryId: true,
      fieldId: true,
      coverImageUrl: true,
      coverImagePublicId: true,
      registrationUrl: true,
      beneficiaries: true,
      status: true,
      createdAt: true,
      updatedAt: true,
      publishedAt: true,
      faculty: true,
      category: true,
      field: true,
      images: true,
    },
  })
}
