import type { Prisma, PrismaClient } from '@prisma/client'

export const staffDirectorySelect = {
  id: true,
  name: true,
  facultyId: true,
  email: true,
  role: true,
  isActive: true,
  lastLoginAt: true,
  faculty: { select: { name: true } },
} satisfies Prisma.UserSelect

export function getStaffDirectory(prisma: PrismaClient) {
  return prisma.user.findMany({
    where: { role: { in: ['PLATFORM_ADMIN', 'SECTOR_OFFICER', 'FACULTY_OFFICER'] } },
    orderBy: { name: 'asc' },
    select: staffDirectorySelect,
  })
}
