"use server"

import { prisma } from '@/lib/prisma'
import { hash, compare } from 'bcrypt'
import { AdminSession } from './auth.types'
import { AuthResult, LoginCredentials } from './auth.types'

export async function createAdmin(credentials: LoginCredentials): Promise<AuthResult> {
  try {
    const existingAdmin = await prisma.user.findUnique({
      where: { email: credentials.email },
    })

    if (existingAdmin) {
      return { success: false, error: 'البريد الإلكتروني مستخدم بالفعل' }
    }

    const passwordHash = await hash(credentials.password, 10)

    const admin = await prisma.user.create({
      data: {
        name: credentials.email,
        email: credentials.email,
        passwordHash,
        role: 'PLATFORM_ADMIN',
      },
    })

    return {
      success: true,
      user: {
        id: admin.id,
        email: admin.email,
        name: admin.email,
      },
    }
  } catch (error) {
    console.error('Error creating admin:', error)
    return { success: false, error: 'حدث خطأ أثناء إنشاء الحساب' }
  }
}

export async function authenticateAdmin(credentials: LoginCredentials): Promise<AuthResult> {
  try {
    const admin = await prisma.user.findUnique({
      where: { email: credentials.email },
    })

    if (!admin) {
      return { success: false, error: 'بيانات تسجيل الدخول غير صحيحة' }
    }

    const isPasswordValid = await compare(credentials.password, admin.passwordHash)

    if (!isPasswordValid) {
      return { success: false, error: 'بيانات تسجيل الدخول غير صحيحة' }
    }

    return {
      success: true,
      user: {
        id: admin.id,
        email: admin.email,
        name: admin.email,
      },
    }
  } catch (error) {
    console.error('Error authenticating admin:', error)
    return { success: false, error: 'حدث خطأ أثناء تسجيل الدخول' }
  }
}

export async function getAdminById(id: string): Promise<AdminSession | null> {
  try {
    const admin = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
      },
    })

    if (!admin) {
      return null
    }

    return {
      id: admin.id,
      email: admin.email,
      name: admin.email,
    }
  } catch (error) {
    console.error('Error getting admin by id:', error)
    return null
  }
}

export async function updateAdminLastLogin(adminId: string): Promise<void> {
  try {
    await prisma.user.update({
      where: { id: adminId },
      data: { lastLoginAt: new Date() },
    })
  } catch (error) {
    console.error('Error updating admin last login:', error)
  }
}