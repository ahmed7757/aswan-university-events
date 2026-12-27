import { readFileSync } from 'fs'
import { join } from 'path'

import { communityFields } from '@/lib/community-fields'

const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf8')

describe('community fields seed', () => {
  it('lists exactly the 8 fields Ahmed named, in order', () => {
    expect(communityFields.map((field) => [field.name, field.slug, field.sortOrder])).toEqual([
      ['ثقافي', 'cultural', 1],
      ['ديني ووطني', 'religious-national', 2],
      ['تدريبي ومهني', 'training-professional', 3],
      ['رياضي وترفيهية', 'sports-recreational', 4],
      ['فني', 'artistic', 5],
      ['إعلامي', 'media', 6],
      ['سياحي', 'tourism', 7],
      ['نفسي وتنمية بشرية', 'psychological-human-development', 8],
    ])
  })

  it('seeds the same 8 fields from seed.ts, seed.mjs and the migration', () => {
    const seedTs = read('prisma/seed.ts')
    expect(seedTs).toContain('communityFields')
    expect(seedTs).toContain('prisma.communityField.upsert')

    for (const path of [
      'prisma/seed.mjs',
      'prisma/seed-demo-events.mjs',
      'prisma/migrations/20261227120000_community_fields/migration.sql',
    ]) {
      const contents = read(path)
      for (const field of communityFields) {
        expect(contents).toContain(field.slug)
        expect(contents).toContain(field.name)
      }
    }
  })

  it('no longer seeds the 5 old demo domains as categories', () => {
    for (const path of ['prisma/seed.mjs', 'prisma/seed-demo-events.mjs']) {
      const contents = read(path)
      for (const slug of ['health', 'environment', 'awareness', 'volunteering']) {
        expect(contents).not.toContain(`slug: '${slug}'`)
      }
    }
    // Demo events carry a field slug from the seeded list, never a domain.
    const demo = read('prisma/seed-demo-events.mjs')
    expect(demo).toContain('fieldSlug')
    expect(demo).not.toContain('domainSlug')
  })
})
