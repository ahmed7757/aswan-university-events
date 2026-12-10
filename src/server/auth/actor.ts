import type { Prisma, Role } from '@prisma/client'
import { auth } from '@/features/auth/lib/auth'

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
  const session = await auth()
  const user = session?.user

  if (!user?.id || !user.email || !user.role) {
    return null
  }

  return {
    id: user.id,
    email: user.email,
    name: user.name ?? user.email,
    role: user.role,
    facultyId: user.facultyId ?? null,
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

  return actor
}

export function facultyScope(actor: Actor): Prisma.EventWhereInput {
  if (actor.role === 'FACULTY_OFFICER') {
    return { facultyId: actor.facultyId ?? '__none__' }
  }

  return {}
}
