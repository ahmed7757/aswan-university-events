/**
 * The 8 community fields (المجالات) Ahmed listed, in his order.
 *
 * This is the canonical seed list: prisma/seed.ts upserts from it, and the
 * community_fields migration inserts the same rows so existing databases get
 * them without a reseed. prisma/seed.mjs and prisma/seed-demo-events.mjs are
 * plain JavaScript and duplicate the list; keep all copies in sync.
 */
export const communityFields = [
  { name: 'ثقافي', slug: 'cultural', sortOrder: 1 },
  { name: 'ديني ووطني', slug: 'religious-national', sortOrder: 2 },
  { name: 'تدريبي ومهني', slug: 'training-professional', sortOrder: 3 },
  { name: 'رياضي وترفيهية', slug: 'sports-recreational', sortOrder: 4 },
  { name: 'فني', slug: 'artistic', sortOrder: 5 },
  { name: 'إعلامي', slug: 'media', sortOrder: 6 },
  { name: 'سياحي', slug: 'tourism', sortOrder: 7 },
  { name: 'نفسي وتنمية بشرية', slug: 'psychological-human-development', sortOrder: 8 },
] as const

/**
 * The 5 demo "domains" that used to live in Category, mapped to the field
 * each one became. The public filter accepts the old `domain` param as an
 * alias and translates these slugs, so old links keep working.
 */
export const legacyDomainFieldSlugs: Record<string, string> = {
  health: 'psychological-human-development',
  education: 'training-professional',
  environment: 'cultural',
  awareness: 'media',
  volunteering: 'religious-national',
}
