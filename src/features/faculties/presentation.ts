import type { Prisma } from '@prisma/client'
import {
  BookOpen,
  BookOpenCheck,
  BriefcaseMedical,
  Cog,
  FlaskConical,
  Gavel,
  GraduationCap,
  Hotel,
  Landmark,
  Languages,
  Monitor,
  Palette,
  Pill,
  ShieldPlus,
  Smile,
  Tractor,
  Users,
  Volleyball,
  type LucideIcon,
} from 'lucide-react'

export const seededFacultyOrder = [
  'medicine', 'dentistry', 'pharmacy', 'nursing', 'engineering',
  'computers-and-information', 'education', 'arts', 'commerce', 'law',
  'science', 'agriculture', 'tourism-and-hotels', 'social-work', 'dar-al-uloom',
  'specific-education', 'alsun', 'physical-education',
] as const

const facultyIcons: Record<string, LucideIcon> = {
  medicine: BriefcaseMedical,
  dentistry: Smile,
  pharmacy: Pill,
  nursing: ShieldPlus,
  engineering: Cog,
  'computers-and-information': Monitor,
  education: GraduationCap,
  arts: Palette,
  commerce: Landmark,
  law: Gavel,
  science: FlaskConical,
  agriculture: Tractor,
  'tourism-and-hotels': Hotel,
  'social-work': Users,
  'dar-al-uloom': BookOpen,
  'specific-education': BookOpenCheck,
  alsun: Languages,
  'physical-education': Volleyball,
}

export function facultyIcon(slug: string) {
  return facultyIcons[slug] || GraduationCap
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
