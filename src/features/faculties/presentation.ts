import type { Prisma } from '@prisma/client'

export const seededFacultyOrder = [
  'medicine', 'dentistry', 'pharmacy', 'nursing', 'engineering',
  'computers-and-information', 'education', 'arts', 'commerce', 'law',
  'science', 'agriculture', 'tourism-and-hotels', 'social-work', 'dar-al-uloom',
  'specific-education', 'alsun', 'physical-education',
] as const

const facultyIcons: Record<string, string> = {
  medicine: 'medical_services',
  dentistry: 'dentistry',
  pharmacy: 'medication',
  nursing: 'health_and_safety',
  engineering: 'engineering',
  'computers-and-information': 'computer',
  education: 'school',
  arts: 'palette',
  commerce: 'account_balance',
  law: 'gavel',
  science: 'science',
  agriculture: 'agriculture',
  'tourism-and-hotels': 'hotel',
  'social-work': 'groups',
  'dar-al-uloom': 'menu_book',
  'specific-education': 'auto_stories',
  alsun: 'translate',
  'physical-education': 'sports_soccer',
}

export function facultyIcon(slug: string) {
  return facultyIcons[slug] || 'school'
}

export function orderFaculties<T extends { slug: string }>(faculties: T[]) {
  const order = new Map<string, number>(seededFacultyOrder.map((slug, index) => [slug, index]))
  return [...faculties].sort((a, b) => (order.get(a.slug) ?? seededFacultyOrder.length) - (order.get(b.slug) ?? seededFacultyOrder.length))
}

export function matchesFacultySearch(name: string, query: string) {
  return name.toLocaleLowerCase('ar-EG').includes(query.trim().toLocaleLowerCase('ar-EG'))
}

export function facultyEventsHref(slug: string) {
  return `/events?faculty=${encodeURIComponent(slug)}&scope=all`
}

// Derived from the groupBy selection used by the faculties loader, so the
// shape cannot drift from what Prisma actually returns.
export type PublishedFacultyCount = Awaited<
  Prisma.GetEventGroupByPayload<{
    by: ['facultyId']
    _count: { facultyId: true }
  }>
>[number]

export function publishedCountForFaculty(facultyId: string, groupedCounts: PublishedFacultyCount[]) {
  return groupedCounts.find((item) => item.facultyId === facultyId)?._count.facultyId || 0
}
