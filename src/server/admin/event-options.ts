import 'server-only'

import { prisma } from '@/lib/prisma'
import { AuthError, type Actor } from '@/server/auth/actor'

export async function loadEventOptions(actor: Actor) {
  if (actor.role !== 'PLATFORM_ADMIN' && actor.role !== 'FACULTY_OFFICER') {
    throw new AuthError(403, 'غير مسموح')
  }

  const categories = await prisma.category.findMany({
    orderBy: { name: 'asc' },
    select: { id: true, name: true, slug: true },
  })

  if (actor.role === 'PLATFORM_ADMIN') {
    const faculties = await prisma.faculty.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, name: true, slug: true },
    })
    return { faculty: faculties[0] ?? null, faculties, categories }
  }

  if (!actor.facultyId) {
    throw new AuthError(403, 'غير مسموح')
  }

  const faculty = await prisma.faculty.findUnique({
    where: { id: actor.facultyId },
    select: { id: true, name: true, slug: true },
  })

  if (!faculty) {
    throw new AuthError(403, 'غير مسموح')
  }

  return { faculty, faculties: [faculty], categories }
}
