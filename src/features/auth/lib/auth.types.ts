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