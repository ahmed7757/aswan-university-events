import { PrismaClient } from '@prisma/client'
import { assertRuntimeEnv } from '@/lib/env'
import { logger } from './logger'

assertRuntimeEnv()

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma
}

export async function connectToDatabase() {
  try {
    await prisma.$connect()
    console.log('Connected to PostgreSQL database')
  } catch (error) {
    logger.error('prisma', 'Database connection error', error)
    throw error
  }
}

export async function disconnectFromDatabase() {
  try {
    await prisma.$disconnect()
    console.log('Disconnected from PostgreSQL database')
  } catch (error) {
    logger.error('prisma', 'Database disconnection error', error)
    throw error
  }
}

export async function executeTransaction<T>(callback: (tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0]) => Promise<T>): Promise<T> {
  return await prisma.$transaction(async (tx) => {
    return await callback(tx)
  })
}
