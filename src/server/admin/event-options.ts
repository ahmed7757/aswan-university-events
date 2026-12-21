import 'server-only'

import { prisma } from '@/lib/prisma'
import { AuthError, type Actor } from '@/server/auth/actor'

export async function loadEventOptions(actor: Actor) {
  if (actor.role !== 'FACULTY_OFFICER') {
    throw new AuthError(403, 'غير مسموح')
  }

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

  return { faculty, categories }
}
