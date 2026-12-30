// Seed script for Aswan University Events Platform
// This script creates initial faculties and categories, and provisions the first admin user.
// Run with: npx prisma db seed

import { PrismaClient } from '@prisma/client'
import { hash } from 'bcrypt'

import { communityFields } from '../src/lib/community-fields'

const prisma = new PrismaClient()

async function main() {
  console.log('Starting seed...')

  // Create faculties
  const faculties = [
    { name: 'كلية الطب', slug: 'medicine' },
    { name: 'كلية التمريض', slug: 'nursing' },
    { name: 'كلية طب بيطري', slug: 'veterinary-medicine' },
    { name: 'كلية علوم', slug: 'science' },
    { name: 'كلية الهندسة', slug: 'engineering' },
    { name: 'كلية هندسة الطاقة', slug: 'energy-engineering' },
    { name: 'كلية تكنولوجيا المصايد والأسماك', slug: 'fisheries-and-aquaculture-technology' },
    { name: 'كلية الزراعة والموارد الطبيعية', slug: 'agriculture-and-natural-resources' },
    { name: 'كلية التربية', slug: 'education' },
    { name: 'كلية الآداب', slug: 'arts' },
    { name: 'كلية الألــسن', slug: 'languages' },
    { name: 'كلية الحقوق', slug: 'law' },
    { name: 'كلية التجارة', slug: 'commerce' },
    { name: 'كلية الآثار', slug: 'archaeology' },
    { name: 'كلية دار العلوم', slug: 'scholar' },
    { name: 'كلية التربية الرياضية', slug: 'physical-education' },
    { name: 'كلية التربية النوعية', slug: 'special-education' },
    { name: 'كلية الخدمة الإجتماعية', slug: 'social-service' },
  ]

  for (const faculty of faculties) {
    await prisma.faculty.upsert({
      where: { slug: faculty.slug },
      update: {},
      create: faculty,
    })
  }

  // Create categories
  const categories = [
    { name: 'مؤتمر', slug: 'conference' },
    { name: 'ورشة عمل', slug: 'workshop' },
    { name: 'ندوة', slug: 'seminar' },
    { name: 'هاكاثون', slug: 'hackathon' },
    { name: 'فعالية اجتماعية', slug: 'social-event' },
    { name: 'فعالية ثقافية', slug: 'cultural-event' },
    { name: 'فعالية أكاديمية', slug: 'academic-event' },
    { name: 'فعالية رياضية', slug: 'sports-event' },
    { name: 'فعالية عبر الإنترنت', slug: 'online-event' },
    { name: 'فعالية حضورية', slug: 'offline-event' },
  ]

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name },
      create: category,
    })
  }

  // Create community fields (المجالات)
  for (const field of communityFields) {
    await prisma.communityField.upsert({
      where: { slug: field.slug },
      update: { name: field.name, sortOrder: field.sortOrder },
      create: field,
    })
  }

  // Create initial admin user
  const hashedPassword = await hash('admin123', 10)
  const adminEmail = 'admin@aswan-university.edu'

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: 'Platform Admin',
      email: adminEmail,
      passwordHash: hashedPassword,
      role: 'PLATFORM_ADMIN',
    },
  })

  console.log('Seed completed successfully')
  console.log(`Created ${faculties.length} faculties`)
  console.log(`Created ${categories.length} categories`)
  console.log(`Created ${communityFields.length} community fields`)
  console.log(`Created admin: ${admin.email}`)
}

main()
  .catch((e) => {
    console.error('Error during seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
