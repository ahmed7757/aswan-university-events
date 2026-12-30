type FieldGroup = { fieldId: string; _count: { _all?: number; fieldId?: number } }

/**
 * الفعاليات حسب المجال: one row per community field read from the database
 * (loadPublicHomeData), zero-count fields included, percentages rounded so
 * they always sum to 100 when anything is published.
 */
export function buildPublicFieldBreakdown(
  fields: readonly { slug: string; name: string; id?: string }[],
  groups: readonly FieldGroup[],
) {
  const counts = new Map(groups.map((group) => [group.fieldId, group._count._all ?? group._count.fieldId ?? 0]))
  const rows = fields.map((field) => ({ ...field, count: counts.get(field.id || '') || 0 }))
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
