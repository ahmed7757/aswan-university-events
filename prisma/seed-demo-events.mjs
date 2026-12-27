/*
 * Offline demo-event fixture preview.
 *
 * This file intentionally does not import Prisma, read environment variables,
 * or access Cloudinary. Event covers are required by the schema and must come
 * from the real upload flow before these rows can be applied safely.
 */

const DEMO_BASE_DATE = '2026-01-05T09:00:00+02:00' // Explicit Africa/Cairo (+02:00) demo base.

// المجالات (community fields), seeded by prisma/seed.ts / seed.mjs and the
// community_fields migration. Keep in sync with src/lib/community-fields.ts.
const fields = [
  { slug: 'cultural', name: 'ثقافي' },
  { slug: 'religious-national', name: 'ديني ووطني' },
  { slug: 'training-professional', name: 'تدريبي ومهني' },
  { slug: 'sports-recreational', name: 'رياضي وترفيهية' },
  { slug: 'artistic', name: 'فني' },
  { slug: 'media', name: 'إعلامي' },
  { slug: 'tourism', name: 'سياحي' },
  { slug: 'psychological-human-development', name: 'نفسي وتنمية بشرية' },
]

// نوع الفعالية (event types), seeded the same way.
const categories = [
  { slug: 'conference', name: 'مؤتمر' },
  { slug: 'workshop', name: 'ورشة عمل' },
  { slug: 'seminar', name: 'ندوة' },
  { slug: 'hackathon', name: 'هاكاثون' },
  { slug: 'social-event', name: 'فعالية اجتماعية' },
  { slug: 'cultural-event', name: 'فعالية ثقافية' },
  { slug: 'academic-event', name: 'فعالية أكاديمية' },
  { slug: 'sports-event', name: 'فعالية رياضية' },
  { slug: 'online-event', name: 'فعالية عبر الإنترنت' },
  { slug: 'offline-event', name: 'فعالية حضورية' },
]

const faculties = [
  { slug: 'education', name: 'كلية التربية' },
  { slug: 'engineering', name: 'كلية الهندسة' },
  { slug: 'medicine', name: 'كلية الطب' },
  { slug: 'commerce', name: 'كلية التجارة' },
  { slug: 'agriculture', name: 'كلية الزراعة' },
]

const event = (slug, title, faculty, field, category, status, day, extra = {}) => ({
  slug,
  title: `${title} (بيانات تجريبية)`,
  facultySlug: faculty,
  fieldSlug: field,
  categorySlug: category,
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
  event('demo-education-health-1', 'قافلة التوعية الصحية', 'education', 'psychological-human-development', 'seminar', 'PUBLISHED', 6, { publishedAt: '2026-01-04T12:00:00+02:00' }),
  event('demo-education-education-1', 'ورشة مهارات التعلم', 'education', 'training-professional', 'workshop', 'PUBLISHED', 8, { publishedAt: '2026-01-04T13:00:00+02:00' }),
  event('demo-education-awareness-1', 'ندوة الوعي الرقمي', 'education', 'media', 'seminar', 'PENDING', 12, { submittedAt: '2026-01-05T09:30:00+02:00' }),
  event('demo-education-volunteering-1', 'يوم التطوع الجامعي', 'education', 'religious-national', 'social-event', 'DRAFT', 16),
  event('demo-education-environment-1', 'مبادرة تعليم أخضر', 'education', 'cultural', 'seminar', 'REJECTED', 20, { submittedAt: '2026-01-05T10:00:00+02:00', reviewedAt: '2026-01-05T14:00:00+02:00', reviewNote: 'بيانات تجريبية مرفوضة للمراجعة.', reviewedById: 'DEMO_PLATFORM_ADMIN_ID' }),
  event('demo-engineering-environment-1', 'هندسة من أجل بيئة أفضل', 'engineering', 'cultural', 'seminar', 'PUBLISHED', 10, { publishedAt: '2026-01-05T11:00:00+02:00' }),
  event('demo-engineering-education-1', 'مختبر الابتكار التعليمي', 'engineering', 'training-professional', 'workshop', 'PUBLISHED', 11, { publishedAt: '2026-01-05T12:00:00+02:00' }),
  event('demo-engineering-volunteering-1', 'فريق الهندسة التطوعي', 'engineering', 'religious-national', 'social-event', 'PENDING', 12, { submittedAt: '2026-01-05T11:00:00+02:00' }),
  event('demo-medicine-health-1', 'يوم صحة المجتمع', 'medicine', 'psychological-human-development', 'seminar', 'PUBLISHED', 13, { publishedAt: '2026-01-05T13:00:00+02:00' }),
  event('demo-medicine-awareness-1', 'التوعية بالوقاية الصحية', 'medicine', 'media', 'seminar', 'DRAFT', 14),
  event('demo-commerce-volunteering-1', 'المسؤولية المجتمعية للأعمال', 'commerce', 'religious-national', 'social-event', 'REJECTED', 15, { submittedAt: '2026-01-05T12:00:00+02:00', reviewedAt: '2026-01-05T15:00:00+02:00', reviewNote: 'بيانات تجريبية مرفوضة للمراجعة.', reviewedById: 'DEMO_PLATFORM_ADMIN_ID' }),
  event('demo-agriculture-environment-1', 'جامعتنا خضراء', 'agriculture', 'cultural', 'seminar', 'PUBLISHED', 16, { publishedAt: '2026-01-05T14:00:00+02:00' }),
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
  console.log('Required field slugs:', fields.map((field) => field.slug).join(', '))
  console.log('Required category slugs:', categories.map((category) => category.slug).join(', '))
  console.log('Covers: BLOCKED — the schema requires real uploaded URL/public ID pairs; no fake or local fixture metadata is used.')
  console.table(demoEvents.map((item) => ({ slug: item.slug, status: item.status, faculty: item.facultySlug, field: item.fieldSlug, category: item.categorySlug, startAt: item.startAt, ...statusFields(item) })))
  console.log('No database connection, credentials, or Cloudinary access was used.')
}

if (process.argv.includes('--apply')) {
  console.error('Apply is blocked: upload real covers through the existing server upload flow first; this script never invents cover metadata.')
  process.exitCode = 2
} else {
  printDryRun()
}
