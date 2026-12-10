import type { Role } from '@prisma/client'
import type { DefaultSession } from 'next-auth'
import type { DefaultJWT } from 'next-auth/jwt'

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      role: Role
      facultyId: string | null
    } & DefaultSession['user']
  }

  interface User {
    id: string
    role: Role
    facultyId: string | null
  }
}

declare module 'next-auth/jwt' {
  interface JWT extends DefaultJWT {
    id: string
    role: Role
    facultyId: string | null
  }
}

export interface AdminSession {
  id: string
  email: string
  name: string
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface AuthResult {
  success: boolean
  error?: string
  user?: AdminSession
}

export interface SessionUser {
  id: string
  email: string
  name: string
  image?: string | null
}

export interface Admin {
  id: string
  email: string
  name: string
  passwordHash: string
  createdAt: Date
  updatedAt: Date
}

export interface CreateAdminInput {
  email: string
  password: string
}