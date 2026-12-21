import type { Prisma, Role } from '@prisma/client'
import { auth } from '@/features/auth/lib/auth'
import { prisma } from '@/lib/prisma'
import { connection } from "next/server"

export interface Actor {
  id: string
  email: string
  name: string
  role: Role
  facultyId: string | null
}

export class AuthError extends Error {
  readonly status: 401 | 403

  constructor(status: 401 | 403, message: string) {
    super(message)
    this.name = 'AuthError'
    this.status = status
  }
}

export async function getActor(): Promise<Actor | null> {
  // Reading the session is request-time: next-auth re-signs the session
  // JWT on every read (random IV via crypto.getRandomValues), which
  // throws the Blocking Route error during prerender. Declaring the
  // connection here covers every caller (public layout, admin pages).
  await connection()
  const session = await auth()
  const user = session?.user

  if (!user?.id) {
    return null
  }

  const currentUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      facultyId: true,
      isActive: true,
    },
  })

  if (!currentUser?.isActive) {
    return null
  }

  return {
    id: currentUser.id,
    email: currentUser.email,
    name: currentUser.name,
    role: currentUser.role,
    facultyId: currentUser.facultyId,
  }
}

export async function requireActor(roles?: Role[]): Promise<Actor> {
  const actor = await getActor()

  if (!actor) {
    throw new AuthError(401, 'غير مصرح')
  }

  if (roles && roles.length > 0 && !roles.includes(actor.role)) {
    throw new AuthError(403, 'غير مسموح')
  }

  if (actor.role === 'FACULTY_OFFICER' && !actor.facultyId) {
    throw new AuthError(403, 'غير مسموح')
  }

  return actor
}

export function facultyScope(actor: Actor): Prisma.EventWhereInput {
  if (actor.role === 'FACULTY_OFFICER') {
    if (!actor.facultyId) {
      throw new AuthError(403, 'غير مسموح')
    }

    return { facultyId: actor.facultyId }
  }

  return {}
}
