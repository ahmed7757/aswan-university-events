import type { Prisma } from '@prisma/client'

export const publicHomeEventWhere: Prisma.EventWhereInput = { status: 'PUBLISHED' }
export const publicHomeEventOrderBy: Prisma.EventOrderByWithRelationInput[] = [
  { publishedAt: 'desc' },
  { id: 'desc' },
]

export const publicHomeDomains = [
  { slug: 'health', name: 'صحي' },
  { slug: 'education', name: 'تعليمي' },
  { slug: 'environment', name: 'بيئي' },
  { slug: 'awareness', name: 'توعوي' },
  { slug: 'volunteering', name: 'تطوعي' },
] as const

type DomainGroup = { categoryId: string; _count: { _all?: number; categoryId?: number } }

export function buildPublicDomainBreakdown(
  domains: readonly { slug: string; name: string; id?: string }[],
  groups: readonly DomainGroup[],
) {
  const counts = new Map(groups.map((group) => [group.categoryId, group._count._all ?? group._count.categoryId ?? 0]))
  const rows = domains.map((domain) => ({ ...domain, count: counts.get(domain.id || '') || 0 }))
  const total = rows.reduce((sum, row) => sum + row.count, 0)
  if (!total) return rows.map((row) => ({ ...row, percentage: 0 }))

  const exact = rows.map((row) => (row.count * 100) / total)
  const percentages = exact.map(Math.floor)
  let remainder = 100 - percentages.reduce((sum, value) => sum + value, 0)
  exact.map((value, index) => ({ index, fraction: value - percentages[index] }))
    .sort((a, b) => b.fraction - a.fraction || a.index - b.index)
    .forEach(({ index }) => { if (remainder > 0) { percentages[index] += 1; remainder -= 1 } })
  return rows.map((row, index) => ({ ...row, percentage: percentages[index] }))
}

export function formatBeneficiaryTotal(total: number | null | undefined) {
  return total == null ? 'لا توجد بيانات مسجلة' : `${total} مستفيد`
}
