/*
 * Offline demo-event fixture preview.
 *
 * This file intentionally does not import Prisma, read environment variables,
 * or access Cloudinary. Event covers are required by the schema and must come
 * from the real upload flow before these rows can be applied safely.
 */

const DEMO_BASE_DATE = '2026-01-05T09:00:00+02:00' // Explicit Africa/Cairo (+02:00) demo base.

const domains = [
  { slug: 'health', name: 'صحي' },
  { slug: 'education', name: 'تعليمي' },
  { slug: 'environment', name: 'بيئي' },
  { slug: 'awareness', name: 'توعوي' },
  { slug: 'volunteering', name: 'تطوعي' },
]

const faculties = [
  { slug: 'education', name: 'كلية التربية' },
  { slug: 'engineering', name: 'كلية الهندسة' },
  { slug: 'medicine', name: 'كلية الطب' },
  { slug: 'commerce', name: 'كلية التجارة' },
  { slug: 'agriculture', name: 'كلية الزراعة' },
]

const event = (slug, title, faculty, domain, status, day, extra = {}) => ({
  slug,
  title: `${title} (بيانات تجريبية)`,
  facultySlug: faculty,
  domainSlug: domain,
  status,
  startAt: `2026-01-${String(day).padStart(2, '0')}T10:00:00+02:00`,
  endAt: `2026-01-${String(day).padStart(2, '0')}T13:00:00+02:00`,
  description: 'فعالية تجريبية لعرض مسار Community Connect.',
  summary: 'فعالية تجريبية ضمن بيانات العرض فقط.',
  format: 'IN_PERSON',
  venue: 'الحرم الجامعي بأسوان',
  beneficiaries: 100 + day,
  ...extra,
})

export const demoEvents = [
  event('demo-education-health-1', 'قافلة التوعية الصحية', 'education', 'health', 'PUBLISHED', 6, { publishedAt: '2026-01-04T12:00:00+02:00' }),
  event('demo-education-education-1', 'ورشة مهارات التعلم', 'education', 'education', 'PUBLISHED', 8, { publishedAt: '2026-01-04T13:00:00+02:00' }),
  event('demo-education-awareness-1', 'ندوة الوعي الرقمي', 'education', 'awareness', 'PENDING', 12, { submittedAt: '2026-01-05T09:30:00+02:00' }),
  event('demo-education-volunteering-1', 'يوم التطوع الجامعي', 'education', 'volunteering', 'DRAFT', 16),
  event('demo-education-environment-1', 'مبادرة تعليم أخضر', 'education', 'environment', 'REJECTED', 20, { submittedAt: '2026-01-05T10:00:00+02:00', reviewedAt: '2026-01-05T14:00:00+02:00', reviewNote: 'بيانات تجريبية مرفوضة للمراجعة.', reviewedById: 'DEMO_SECTOR_OFFICER_ID' }),
  event('demo-engineering-environment-1', 'هندسة من أجل بيئة أفضل', 'engineering', 'environment', 'PUBLISHED', 10, { publishedAt: '2026-01-05T11:00:00+02:00' }),
  event('demo-engineering-education-1', 'مختبر الابتكار التعليمي', 'engineering', 'education', 'PUBLISHED', 11, { publishedAt: '2026-01-05T12:00:00+02:00' }),
  event('demo-engineering-volunteering-1', 'فريق الهندسة التطوعي', 'engineering', 'volunteering', 'PENDING', 12, { submittedAt: '2026-01-05T11:00:00+02:00' }),
  event('demo-medicine-health-1', 'يوم صحة المجتمع', 'medicine', 'health', 'PUBLISHED', 13, { publishedAt: '2026-01-05T13:00:00+02:00' }),
  event('demo-medicine-awareness-1', 'التوعية بالوقاية الصحية', 'medicine', 'awareness', 'DRAFT', 14),
  event('demo-commerce-volunteering-1', 'المسؤولية المجتمعية للأعمال', 'commerce', 'volunteering', 'REJECTED', 15, { submittedAt: '2026-01-05T12:00:00+02:00', reviewedAt: '2026-01-05T15:00:00+02:00', reviewNote: 'بيانات تجريبية مرفوضة للمراجعة.', reviewedById: 'DEMO_SECTOR_OFFICER_ID' }),
  event('demo-agriculture-environment-1', 'جامعتنا خضراء', 'agriculture', 'environment', 'PUBLISHED', 16, { publishedAt: '2026-01-05T14:00:00+02:00' }),
]

const statusFields = (item) => ({
  publishedAt: item.status === 'PUBLISHED' ? item.publishedAt : null,
  submittedAt: ['PENDING', 'REJECTED'].includes(item.status) ? item.submittedAt : null,
  reviewedAt: item.status === 'REJECTED' ? item.reviewedAt : null,
  reviewedById: item.status === 'REJECTED' ? item.reviewedById : null,
  reviewNote: item.status === 'REJECTED' ? item.reviewNote : null,
})

function printDryRun() {
  console.log('Community Connect demo event fixtures (offline dry-run)')
  console.log(`Base date: ${DEMO_BASE_DATE} (Africa/Cairo)`) 
  console.log('Required faculty slugs:', faculties.map((faculty) => faculty.slug).join(', '))
  console.log('Required domain slugs:', domains.map((domain) => domain.slug).join(', '))
  console.log('Covers: BLOCKED — the schema requires real uploaded URL/public ID pairs; no fake or local fixture metadata is used.')
  console.table(demoEvents.map((item) => ({ slug: item.slug, status: item.status, faculty: item.facultySlug, domain: item.domainSlug, startAt: item.startAt, ...statusFields(item) })))
  console.log('No database connection, credentials, or Cloudinary access was used.')
}

if (process.argv.includes('--apply')) {
  console.error('Apply is blocked: upload real covers through the existing server upload flow first; this script never invents cover metadata.')
  process.exitCode = 2
} else {
  printDryRun()
}
