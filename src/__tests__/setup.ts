import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

export async function seedDatabase() {
  console.log('Seeding test database...')

  // Create test faculties
  const faculties = [
    { name: 'Medicine', slug: 'medicine' },
    { name: 'Nursing', slug: 'nursing' },
    { name: 'Science', slug: 'science' },
  ]

  for (const faculty of faculties) {
    await prisma.faculty.upsert({
      where: { slug: faculty.slug },
      update: {},
      create: faculty,
    })
  }

  // Create test categories
  const categories = [
    { name: 'Conference', slug: 'conference' },
    { name: 'Workshop', slug: 'workshop' },
    { name: 'Seminar', slug: 'seminar' },
  ]

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    })
  }

  // Create test admin user
  const hashedPassword = await bcrypt.hash('test123', 10)
  const adminEmail = 'admin@test.com'

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: 'Test Admin',
      email: adminEmail,
      passwordHash: hashedPassword,
      role: 'PLATFORM_ADMIN',
    },
  })

  console.log('Test database seeded successfully')
}

export async function cleanupDatabase() {
  console.log('Cleaning up test database...')

  await prisma.user.deleteMany()
  await prisma.eventImage.deleteMany()
  await prisma.event.deleteMany()
  await prisma.category.deleteMany()
  await prisma.faculty.deleteMany()

  console.log('Test database cleaned up successfully')
}

export { prisma }