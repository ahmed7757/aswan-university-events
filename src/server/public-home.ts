import type { Prisma } from '@prisma/client'

export const publicHomeEventWhere: Prisma.EventWhereInput = { status: 'PUBLISHED' }
export const publicHomeEventOrderBy: Prisma.EventOrderByWithRelationInput[] = [
  { publishedAt: 'desc' },
  { id: 'desc' },
]

export function formatBeneficiaryTotal(total: number | null | undefined) {
  return total == null ? 'لا توجد بيانات مسجلة' : `${total} مستفيد`
}
