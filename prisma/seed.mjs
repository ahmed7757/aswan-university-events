import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

function getRequiredEnv(name) {
  const value = process.env[name]
  if (!value || !value.trim()) {
    throw new Error(`Missing required environment variable: ${name}`)
  }
  return value
}

async function main() {
  const platformAdminPassword = getRequiredEnv('DEMO_PLATFORM_ADMIN_PASSWORD')
  const sectorOfficerPassword = getRequiredEnv('DEMO_SECTOR_OFFICER_PASSWORD')
  const facultyOfficerPassword = getRequiredEnv('DEMO_FACULTY_OFFICER_PASSWORD')

  console.log('Starting Community Connect demo seed...')

  const faculties = [
    { name: 'كلية الطب', slug: 'medicine' },
    { name: 'كلية طب الأسنان', slug: 'dentistry' },
    { name: 'كلية الصيدلة', slug: 'pharmacy' },
    { name: 'كلية التمريض', slug: 'nursing' },
    { name: 'كلية الهندسة', slug: 'engineering' },
    { name: 'كلية الحاسبات والمعلومات', slug: 'computers-and-information' },
    { name: 'كلية التربية', slug: 'education' },
    { name: 'كلية الآداب', slug: 'arts' },
    { name: 'كلية التجارة', slug: 'commerce' },
    { name: 'كلية الحقوق', slug: 'law' },
    { name: 'كلية العلوم', slug: 'science' },
    { name: 'كلية الزراعة', slug: 'agriculture' },
    { name: 'كلية السياحة والفنادق', slug: 'tourism-and-hotels' },
    { name: 'كلية الخدمة الاجتماعية', slug: 'social-work' },
    { name: 'كلية دار العلوم', slug: 'dar-al-uloom' },
    { name: 'كلية التربية النوعية', slug: 'specific-education' },
    { name: 'كلية الألسن', slug: 'alsun' },
    { name: 'كلية التربية الرياضية', slug: 'physical-education' },
  ]

  let educationFacultyId = null
  for (const faculty of faculties) {
    const record = await prisma.faculty.upsert({
      where: { slug: faculty.slug },
      update: { name: faculty.name },
      create: faculty,
    })
    if (faculty.slug === 'education') {
      educationFacultyId = record.id
    }
  }

  if (!educationFacultyId) {
    throw new Error('Failed to resolve education faculty ID')
  }

  const categories = [
    { name: 'صحي', slug: 'health' },
    { name: 'تعليمي', slug: 'education' },
    { name: 'بيئي', slug: 'environment' },
    { name: 'توعوي', slug: 'awareness' },
    { name: 'تطوعي', slug: 'volunteering' },
  ]

  for (const category of categories) {
    await prisma.category.upsert({
      where: { slug: category.slug },
      update: { name: category.name },
      create: category,
    })
  }

  const staffAccounts = [
    {
      email: 'admin@aswan.edu.eg',
      name: 'مدير المنصة',
      role: 'PLATFORM_ADMIN',
      facultyId: null,
      password: platformAdminPassword,
    },
    {
      email: 'sector@aswan.edu.eg',
      name: 'مسؤول قطاع خدمة المجتمع',
      role: 'SECTOR_OFFICER',
      facultyId: null,
      password: sectorOfficerPassword,
    },
    {
      email: 'officer@aswan.edu.eg',
      name: 'مسؤول كلية التربية',
      role: 'FACULTY_OFFICER',
      facultyId: educationFacultyId,
      password: facultyOfficerPassword,
    },
  ]

  for (const account of staffAccounts) {
    const passwordHash = await bcrypt.hash(account.password, 10)
    await prisma.user.upsert({
      where: { email: account.email },
      update: {
        name: account.name,
        role: account.role,
        facultyId: account.facultyId,
      },
      create: {
        email: account.email,
        name: account.name,
        role: account.role,
        facultyId: account.facultyId,
        passwordHash,
      },
    })
  }

  console.log('Seed completed successfully')
  console.log(`Upserted ${faculties.length} faculties`)
  console.log(`Upserted ${categories.length} categories`)
  console.log(`Upserted ${staffAccounts.length} staff accounts`)
}

main()
  .catch((e) => {
    console.error('Error during seed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
