
jest.mock('server-only', () => ({}))
jest.mock('next/cache', () => ({ revalidateTag: jest.fn(), cacheLife: jest.fn(), cacheTag: jest.fn() }))
jest.mock('next/server', () => {
  const actual = jest.requireActual('next/server')
  return { ...actual, connection: jest.fn(async () => {}) }
})
jest.mock('@/features/auth/lib/auth', () => ({ auth: jest.fn() }))
jest.mock('@/server/uploads/cover-receipt', () => ({
  createCoverReceipt: jest.fn(),
  isCoverReceiptConfigured: jest.fn(() => true),
  verifyCoverReceipt: jest.fn(() => ({
    url: 'https://example.test/cover.jpg',
    publicId: 'demo/cover',
    userId: 'faculty-officer-a',
    facultyId: 'faculty-a',
  })),
}))

// In-memory fixture store standing in for Prisma. No live database.
interface FixtureEvent {
  id: string
  title: string
  slug?: string
  summary?: string | null
  status: string
  startAt: Date
  endAt: Date
  facultyId?: string
  categoryId?: string
  fieldId?: string
  faculty?: { id?: string; name?: string; slug: string }
  category?: { id?: string; name?: string; slug: string }
  field?: { id?: string; name?: string; slug: string }
  coverImageUrl?: string
  publishedAt?: Date | null
  submittedAt?: Date | null
  createdAt?: Date
  [key: string]: unknown
}

interface WhereClause {
  AND?: WhereClause[]
  OR?: WhereClause[]
  status?: string | { in?: string[] }
  id?: string | { not?: string }
  facultyId?: string
  faculty?: { slug?: string }
  category?: { slug?: string }
  field?: { slug?: string }
  title?: { contains?: string }
  summary?: { contains?: string }
  endAt?: { gte?: Date; lt?: Date }
  startAt?: { gte?: Date }
}

type OrderBy = Record<string, string>

interface CreateData {
  title: string
  slug: string
  summary?: string | null
  status: string
  startAt: Date
  endAt: Date
  faculty: { connect: { id: string } }
  category: { connect: { id: string } }
  field: { connect: { id: string } }
  coverImageUrl: string
}
const store: { events: FixtureEvent[] } = { events: [] }

function matchesWhere(event: FixtureEvent, where?: WhereClause): boolean {
  if (!where) return true
  if (where.AND) return where.AND.every((condition) => matchesWhere(event, condition))
  if (where.OR) return where.OR.some((condition) => matchesWhere(event, condition))
  if (typeof where.status === 'string' && event.status !== where.status) return false
  if (where.id && typeof where.id === 'string' && event.id !== where.id) return false
  if (typeof where.id === 'object' && where.id.not && event.id === where.id.not) return false
  if (where.facultyId && event.facultyId !== where.facultyId) return false
  if (where.faculty?.slug && event.faculty?.slug !== where.faculty.slug) return false
  if (where.category?.slug && event.category?.slug !== where.category.slug) return false
  if (where.field?.slug && event.field?.slug !== where.field.slug) return false
  if (where.title?.contains && !event.title.toLowerCase().includes(where.title.contains.toLowerCase())) return false
  if (where.summary?.contains && !(event.summary || '').toLowerCase().includes(where.summary.contains.toLowerCase())) return false
  if (where.endAt?.gte && !(event.endAt >= where.endAt.gte)) return false
  if (where.endAt?.lt && !(event.endAt < where.endAt.lt)) return false
  if (where.startAt?.gte && !(event.startAt >= where.startAt.gte)) return false
  return true
}

function applyOrder(events: FixtureEvent[], orderBy: OrderBy | OrderBy[]) {
  const orders = Array.isArray(orderBy) ? orderBy : [orderBy]
  return [...events].sort((a, b) => {
    for (const order of orders) {
      const [field, direction] = Object.entries(order)[0] as [string, string]
      const leftValue = a[field]
      const left = (leftValue instanceof Date ? leftValue.getTime() : leftValue) as string | number
      const rightValue = b[field]
      const right = (rightValue instanceof Date ? rightValue.getTime() : rightValue) as string | number
      if (left < right) return direction === 'desc' ? 1 : -1
      if (left > right) return direction === 'desc' ? -1 : 1
    }
    return 0
  })
}

interface FixturePrisma {
  user: Record<string, jest.Mock>
  category: Record<string, jest.Mock>
  communityField: Record<string, jest.Mock>
  faculty: Record<string, jest.Mock>
  event: Record<string, jest.Mock>
  $transaction: jest.Mock
}

const fixturePrisma: FixturePrisma = {
  user: { findUnique: jest.fn() },
  category: {
    findUnique: jest.fn(async ({ where }: { where: { id: string } }) => (where.id === 'category-a' ? { id: 'category-a' } : null)),
    findMany: jest.fn(async () => [{ name: 'ندوة', slug: 'seminar' }]),
  },
  communityField: {
    findUnique: jest.fn(async ({ where }: { where: { id: string } }) => (where.id === 'field-a' ? { id: 'field-a' } : null)),
    findMany: jest.fn(async () => [{ id: 'field-a', name: 'ثقافي', slug: 'cultural' }]),
  },
  faculty: {
    findMany: jest.fn(async () => [{ id: 'faculty-a', name: 'Education', slug: 'education' }]),
  },
  event: {
    create: jest.fn(async ({ data }: { data: CreateData }) => {
      const event = {
        id: `event-${store.events.length + 1}`,
        title: data.title,
        slug: data.slug,
        summary: data.summary || null,
        status: data.status,
        startAt: data.startAt,
        endAt: data.endAt,
        facultyId: data.faculty.connect.id,
        categoryId: data.category.connect.id,
        fieldId: data.field.connect.id,
        faculty: { id: 'faculty-a', name: 'Education', slug: 'education' },
        category: { id: 'category-a', name: 'ندوة', slug: 'seminar' },
        field: { id: 'field-a', name: 'ثقافي', slug: 'cultural' },
        coverImageUrl: data.coverImageUrl,
        publishedAt: null,
        submittedAt: null,
      }
      store.events.push(event)
      return event
    }),
    updateMany: jest.fn(async ({ where, data }: { where: WhereClause; data: Partial<FixtureEvent> }) => {
      let count = 0
      for (const event of store.events) {
        const statusMatches = typeof where.status === 'object' && Array.isArray(where.status.in)
          ? where.status.in.includes(event.status)
          : !where.status || event.status === where.status
        if (event.id === where.id && statusMatches && (!where.facultyId || event.facultyId === where.facultyId)) {
          Object.assign(event, data)
          count += 1
        }
      }
      return { count }
    }),
    findFirst: jest.fn(async ({ where }: { where?: WhereClause }) => store.events.find((event) => matchesWhere(event, where)) || null),
    findUnique: jest.fn(async ({ where }: { where: { id: string } }) => store.events.find((event) => event.id === where.id) || null),
    findMany: jest.fn(async ({ where, orderBy, skip = 0, take }: { where?: WhereClause; orderBy?: OrderBy | OrderBy[]; skip?: number; take?: number } = {}) => {
      const rows = applyOrder(store.events.filter((event) => matchesWhere(event, where)), orderBy || [{ startAt: 'asc' }])
      return take ? rows.slice(skip, skip + take) : rows.slice(skip)
    }),
    count: jest.fn(async ({ where }: { where?: WhereClause } = {}) => store.events.filter((event) => matchesWhere(event, where)).length),
    groupBy: jest.fn(async ({ by, where }: { by: string[]; where?: WhereClause }) => {
      const groups = new Map<string, number>()
      for (const event of store.events.filter((row) => matchesWhere(row, where))) {
        const key = String(event[by[0]])
        groups.set(key, (groups.get(key) || 0) + 1)
      }
      return [...groups.entries()].map(([key, count]) => ({ [by[0]]: key, _count: { _all: count, [by[0]]: count } }))
    }),
  },
  $transaction: jest.fn(async (input: unknown) =>
    Array.isArray(input) ? Promise.all(input) : (input as (tx: typeof fixturePrisma) => Promise<unknown>)(fixturePrisma),
  ),
}

jest.mock('@/lib/prisma', () => ({ prisma: fixturePrisma }))

import { auth } from '@/features/auth/lib/auth'
import { revalidateTag } from 'next/cache'
import {
  buildEventOrderBy,
  buildEventWhere,
  buildPublicEventOrderBy,
  buildPublicEventWhere,
  loadFacultyDirectory,
  loadPublicEventsListing,
  loadPublicHomeData,
  loadReviewQueue,
  publishedOnlyWhere,
} from '@/server/events/query'
import { parsePublicEventFilters } from '@/server/public-events/filters'
import { POST as createEvent } from '@/../app/api/admin/events/route'
import { POST as submitEvent } from '@/../app/api/admin/events/[id]/submit/route'
import { POST as approveEvent } from '@/../app/api/admin/events/[id]/approve/route'

const mockedAuth = auth as jest.Mock
const mockedUser = fixturePrisma.user.findUnique as jest.Mock

const accounts = {
  faculty: { id: 'faculty-officer-a', email: 'a@example.test', name: 'Faculty A', role: 'FACULTY_OFFICER', facultyId: 'faculty-a', isActive: true },
  sector: { id: 'platform-admin-2', email: 'platform2@example.test', name: 'Platform Two', role: 'PLATFORM_ADMIN', facultyId: null, isActive: true },
}

function useAccount(account: typeof accounts[keyof typeof accounts]) {
  mockedAuth.mockResolvedValue({ user: { id: account.id } })
  mockedUser.mockResolvedValue(account)
}

beforeEach(() => {
  store.events = []
  jest.clearAllMocks()
  fixturePrisma.category.findUnique.mockImplementation(async ({ where }: { where: { id: string } }) =>
    where.id === 'category-a' ? { id: 'category-a' } : null,
  )
  fixturePrisma.category.findMany.mockResolvedValue([{ name: 'ندوة', slug: 'seminar' }])
  fixturePrisma.communityField.findUnique.mockImplementation(async ({ where }: { where: { id: string } }) =>
    where.id === 'field-a' ? { id: 'field-a' } : null,
  )
  fixturePrisma.communityField.findMany.mockResolvedValue([{ id: 'field-a', name: 'ثقافي', slug: 'cultural' }])
  fixturePrisma.faculty.findMany.mockResolvedValue([{ id: 'faculty-a', name: 'Education', slug: 'education' }])
})

describe('event filter and order parity', () => {
  it('keeps generic category (type) and public field (المجال) slug conditions apart', () => {
    const generic = buildEventWhere({ faculty: 'education', category: 'seminar' }) as unknown as { AND: unknown[] }
    const now = new Date('2030-01-01T00:00:00Z')
    const publicWhere = buildPublicEventWhere(
      parsePublicEventFilters(new URLSearchParams('faculty=education&field=cultural&scope=all')),
      now,
    ) as unknown as { AND: unknown[] }

    expect(generic.AND).toContainEqual({ faculty: { slug: 'education' } })
    expect(generic.AND).toContainEqual({ category: { slug: 'seminar' } })
    expect(publicWhere.AND).toContainEqual({ faculty: { slug: 'education' } })
    expect(publicWhere.AND).toContainEqual({ field: { slug: 'cultural' } })
    expect(publicWhere.AND).not.toContainEqual({ category: { slug: 'cultural' } })
  })

  it('filters the public listing by field slug; an unknown slug matches nothing', async () => {
    const now = new Date('2030-01-10T00:00:00Z')
    const base = {
      id: 'seed-field', title: 'Cultural event', slug: 'cultural-event', summary: 'Summary',
      status: 'PUBLISHED', startAt: new Date('2030-01-20T10:00:00Z'), endAt: new Date('2030-01-20T12:00:00Z'),
      facultyId: 'faculty-a', categoryId: 'category-a', fieldId: 'field-a',
      faculty: { id: 'faculty-a', name: 'Education', slug: 'education' },
      category: { id: 'category-a', name: 'ندوة', slug: 'seminar' },
      field: { id: 'field-a', name: 'ثقافي', slug: 'cultural' },
      coverImageUrl: 'https://example.test/cover.jpg', publishedAt: new Date('2030-01-01T00:00:00Z'),
    }
    store.events.push(base)

    const matching = await loadPublicEventsListing(
      fixturePrisma as never,
      parsePublicEventFilters(new URLSearchParams('field=cultural&scope=all')),
      true,
      now,
    )
    expect(matching.totalCount).toBe(1)
    expect(matching.fields).toEqual([{ id: 'field-a', name: 'ثقافي', slug: 'cultural' }])

    const unknown = await loadPublicEventsListing(
      fixturePrisma as never,
      parsePublicEventFilters(new URLSearchParams('field=no-such-field&scope=all')),
      true,
      now,
    )
    expect(unknown.totalCount).toBe(0)
    expect(unknown.events).toHaveLength(0)
  })

  it('keeps the public result set published-only with title-or-summary search and scope', () => {
    const now = new Date('2030-01-01T00:00:00Z')
    const upcoming = buildPublicEventWhere(
      parsePublicEventFilters(new URLSearchParams('q=workshop')),
      now,
    ) as unknown as { AND: unknown[] }
    expect(upcoming.AND[0]).toEqual(publishedOnlyWhere)
    expect(upcoming.AND).toContainEqual({
      OR: [
        { title: { contains: 'workshop', mode: 'insensitive' } },
        { summary: { contains: 'workshop', mode: 'insensitive' } },
      ],
    })
    expect(upcoming.AND).toContainEqual({ endAt: { gte: now } })

    // The generic filter stays title-only and carries no implicit status;
    // handlers add published-only / faculty scope themselves.
    expect(buildEventWhere({ title: 'workshop' })).toEqual({
      AND: [{ title: { contains: 'workshop', mode: 'insensitive' } }],
    })
    expect(buildEventWhere({})).toEqual({})
  })

  it('reads bare date filters as whole Cairo calendar days', () => {
    expect(buildEventWhere({ startDate: '2026-12-22', endDate: '2026-12-22' })).toEqual({
      AND: [
        { startAt: { gte: new Date('2026-12-21T22:00:00.000Z') } },
        { endAt: { lte: new Date('2026-12-22T21:59:59.999Z') } },
      ],
    })
    expect(buildEventWhere({ startDate: '2026-12-22T10:00:00+02:00' })).toEqual({
      AND: [{ startAt: { gte: new Date('2026-12-22T08:00:00.000Z') } }],
    })
  })

  it('keeps public sorting primary fields identical to API sorting, plus id tiebreak', () => {
    for (const sort of ['startAt_ASC', 'startAt_DESC', 'title_ASC', 'title_DESC'] as const) {
      const filters = parsePublicEventFilters(new URLSearchParams(`sort=${sort}`))
      const [primary, tiebreak] = buildPublicEventOrderBy(filters)
      expect(primary).toEqual(buildEventOrderBy(sort))
      const direction = Object.values(primary)[0]
      expect(tiebreak).toEqual({ id: direction })
    }
    // API-only sorts keep working and unknown values fall back as before.
    expect(buildEventOrderBy('createdAt_DESC')).toEqual({ createdAt: 'desc' })
    expect(buildEventOrderBy('nonsense')).toEqual({ startAt: 'asc' })
    expect(buildEventOrderBy(undefined)).toEqual({ startAt: 'asc' })
  })
})

describe('page data loaders on local fixtures', () => {
  const now = new Date('2030-01-10T00:00:00Z')

  function seed(status: string, overrides: Partial<FixtureEvent> = {}): FixtureEvent {
    const event = {
      id: `seed-${store.events.length + 1}`,
      title: `Event ${store.events.length + 1}`,
      slug: `event-${store.events.length + 1}`,
      summary: 'Summary',
      status,
      startAt: new Date('2030-01-20T10:00:00Z'),
      endAt: new Date('2030-01-20T12:00:00Z'),
      facultyId: 'faculty-a',
      categoryId: 'category-a',
      faculty: { id: 'faculty-a', name: 'Education', slug: 'education' },
      category: { id: 'category-a', name: 'ندوة', slug: 'seminar' },
      fieldId: 'field-a',
      field: { id: 'field-a', name: 'ثقافي', slug: 'cultural' },
      coverImageUrl: 'https://example.test/cover.jpg',
      publishedAt: new Date('2030-01-01T00:00:00Z'),
      submittedAt: new Date('2030-01-02T00:00:00Z'),
      createdAt: new Date('2030-01-01T00:00:00Z'),
      ...overrides,
    }
    store.events.push(event)
    return event
  }

  it('loads only published events for home, listing, and faculty counts', async () => {
    seed('PUBLISHED')
    seed('DRAFT')
    seed('PENDING')

    const home = await loadPublicHomeData(fixturePrisma as never)
    expect(home.events).toHaveLength(1)
    expect(home.publishedCount).toBe(1)

    const listing = await loadPublicEventsListing(
      fixturePrisma as never,
      parsePublicEventFilters(new URLSearchParams()),
      false,
      now,
    )
    expect(listing.totalCount).toBe(1)
    expect(listing.events).toHaveLength(1)
    expect(listing.fellBackToAll).toBe(false)

    const [, publishedCounts] = await loadFacultyDirectory(fixturePrisma as never)
    expect(publishedCounts).toEqual([
      expect.objectContaining({ facultyId: 'faculty-a' }),
    ])
  })

  it('falls back to latest published events when none are upcoming', async () => {
    seed('PUBLISHED', {
      startAt: new Date('2029-12-20T10:00:00Z'),
      endAt: new Date('2029-12-20T12:00:00Z'),
    })
    seed('DRAFT', {
      startAt: new Date('2029-12-21T10:00:00Z'),
      endAt: new Date('2029-12-21T12:00:00Z'),
    })

    const listing = await loadPublicEventsListing(
      fixturePrisma as never,
      parsePublicEventFilters(new URLSearchParams()),
      false,
      now,
    )
    expect(listing.fellBackToAll).toBe(true)
    expect(listing.totalCount).toBe(1)
    expect(listing.events).toHaveLength(1)
  })

  it('loads only pending events for the review queue', async () => {
    seed('PENDING')
    seed('PUBLISHED')
    const queue = await loadReviewQueue(fixturePrisma as never)
    expect(queue.totalCount).toBe(1)
    expect(queue.events).toHaveLength(1)
  })
})

describe('create, submit, approve, publish flow on local fixtures', () => {
  it('runs the expected flow and the published event appears in the public listing', async () => {
    useAccount(accounts.faculty)
    const created = await createEvent({
      json: async () => ({
        title: 'Fixture Workshop',
        description: 'A workshop from local fixtures',
        summary: 'Fixture summary',
        facultyId: 'faculty-a',
        categoryId: 'category-a',
        fieldId: 'field-a',
        organizer: 'Education Faculty',
        format: 'IN_PERSON',
        startAt: '2030-02-01T10:00:00.000Z',
        endAt: '2030-02-01T12:00:00.000Z',
        venue: 'Main hall',
        coverReceipt: 'fixture-receipt',
        status: 'DRAFT',
      }),
    } as never)
    expect(created.status).toBe(201)
    // Create/submit only produce DRAFT/PENDING events: no invalidation yet.
    expect(revalidateTag as jest.Mock).not.toHaveBeenCalled()
    const event = store.events[0]
    expect(event.status).toBe('DRAFT')

    // Drafts stay out of the public listing.
    let listing = await loadPublicEventsListing(
      fixturePrisma as never,
      parsePublicEventFilters(new URLSearchParams('scope=all')),
      true,
      new Date('2030-01-10T00:00:00Z'),
    )
    expect(listing.totalCount).toBe(0)

    const submitted = await submitEvent({} as never, { params: Promise.resolve({ id: event.id }) })
    expect(submitted.status).toBe(200)
    expect(event.status).toBe('PENDING')
    expect(event.submittedAt).toBeInstanceOf(Date)

    useAccount(accounts.sector)
    const approved = await approveEvent(
      { json: async () => ({ reviewNote: 'Approved' }) } as never,
      { params: Promise.resolve({ id: event.id }) },
    )
    expect(approved.status).toBe(200)
    expect(revalidateTag as jest.Mock).toHaveBeenCalledWith('events', { expire: 0 })
    expect(event.status).toBe('PUBLISHED')
    expect(event.publishedAt).toBeInstanceOf(Date)

    listing = await loadPublicEventsListing(
      fixturePrisma as never,
      parsePublicEventFilters(new URLSearchParams()),
      false,
      new Date('2030-01-10T00:00:00Z'),
    )
    expect(listing.totalCount).toBe(1)
    expect(listing.events[0].title).toBe('Fixture Workshop')
  })
})
