
jest.mock('server-only', () => ({}))
jest.mock('next/cache', () => ({ revalidateTag: jest.fn(), cacheLife: jest.fn(), cacheTag: jest.fn() }))
jest.mock('next/server', () => {
  const actual = jest.requireActual('next/server')
  return { ...actual, connection: jest.fn(async () => {}) }
})
jest.mock('@/features/auth/lib/auth', () => ({ auth: jest.fn() }))
jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findUnique: jest.fn() },
    event: {
      findFirst: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      updateMany: jest.fn(),
      deleteMany: jest.fn(),
      count: jest.fn(),
    },
    eventImage: { deleteMany: jest.fn() },
    category: { findUnique: jest.fn() },
    communityField: { findUnique: jest.fn() },
    $transaction: jest.fn(),
  },
}))

import { auth } from '@/features/auth/lib/auth'
import { prisma } from '@/lib/prisma'
import { PATCH, DELETE } from '@/../app/api/admin/events/[id]/route'
import { POST as submit } from '@/../app/api/admin/events/[id]/submit/route'
import { POST as approve } from '@/../app/api/admin/events/[id]/approve/route'
import { POST as reject } from '@/../app/api/admin/events/[id]/reject/route'
import { GET as publicList } from '@/../app/api/public/events/route'
import { GET as publicDetail } from '@/../app/api/public/events/[slug]/route'
import { GET as adminStats } from '@/../app/api/admin/stats/route'
import { revalidateTag } from 'next/cache'

const mockedAuth = auth as jest.Mock
const mockedUser = prisma.user.findUnique as jest.Mock
const mockedEvent = prisma.event as unknown as Record<string, jest.Mock>
const mockedCategory = prisma.category.findUnique as jest.Mock
const mockedField = (prisma as unknown as { communityField: { findUnique: jest.Mock } }).communityField.findUnique
const mockedTransaction = prisma.$transaction as jest.Mock
const mockedRevalidateTag = revalidateTag as jest.Mock

const accounts = {
  facultyA: { id: 'faculty-officer-a', email: 'a@example.test', name: 'Faculty A', role: 'FACULTY_OFFICER', facultyId: 'faculty-a', isActive: true },
  sector: { id: 'platform-admin-2', email: 'platform2@example.test', name: 'Platform Two', role: 'PLATFORM_ADMIN', facultyId: null, isActive: true },
  platform: { id: 'platform-admin', email: 'platform@example.test', name: 'Platform', role: 'PLATFORM_ADMIN', facultyId: null, isActive: true },
}

const draft = {
  id: 'event-a', title: 'Draft A', description: 'Description', summary: null, slug: 'draft-a',
  startAt: new Date('2030-01-01T10:00:00Z'), endAt: new Date('2030-01-01T12:00:00Z'),
  format: 'IN_PERSON', venue: null, onlineUrl: null, organizer: null, registrationUrl: null,
  coverImageUrl: 'https://example.test/cover.jpg', coverImagePublicId: 'demo/cover',
  facultyId: 'faculty-a', categoryId: 'category-a', fieldId: 'field-a', status: 'DRAFT',
}

function useAccount(account: typeof accounts[keyof typeof accounts]) {
  mockedAuth.mockResolvedValue({ user: { id: account.id } } as never)
  mockedUser.mockResolvedValue(account)
}

function params(id: string) {
  return { params: Promise.resolve({ id }) }
}

function jsonRequest(body: unknown) {
  return { json: async () => body } as never
}

beforeEach(() => {
  jest.clearAllMocks()
})

describe('admin event route handlers', () => {
  it('edits only the authorized faculty draft and reports no-match writes', async () => {
    useAccount(accounts.facultyA)
    mockedEvent.findFirst
      .mockResolvedValueOnce(draft)
      .mockResolvedValueOnce({ status: 'DRAFT' })
    mockedCategory.mockResolvedValue({ id: 'category-a' })
    mockedField.mockResolvedValue({ id: 'field-a' })
    mockedEvent.updateMany.mockResolvedValue({ count: 1 })
    const response = await PATCH(jsonRequest({ title: 'Updated draft' }), params('event-a'))
    expect(response.status).toBe(200)
    // PATCH only edits DRAFT/REJECTED events: no public cache invalidation.
    expect(mockedRevalidateTag).not.toHaveBeenCalled()
    expect(mockedEvent.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'event-a', facultyId: 'faculty-a', status: { in: ['DRAFT', 'REJECTED'] } },
    }))

    jest.clearAllMocks()
    useAccount(accounts.facultyA)
    mockedEvent.findFirst.mockResolvedValueOnce(draft).mockResolvedValueOnce({ status: 'DRAFT' })
    mockedCategory.mockResolvedValue({ id: 'category-a' })
    mockedField.mockResolvedValue({ id: 'field-a' })
    mockedEvent.updateMany.mockResolvedValue({ count: 0 })
    const noMatch = await PATCH(jsonRequest({ title: 'Updated draft' }), params('event-a'))
    expect([404, 409]).toContain(noMatch.status)
    expect(mockedRevalidateTag).not.toHaveBeenCalled()
  })

  it('lets the owning faculty officer correct a rejected event and returns it to DRAFT without clearing its review note', async () => {
    const rejected = { ...draft, status: 'REJECTED', reviewNote: 'Needs correction' }
    const corrected = { ...rejected, status: 'DRAFT' }
    useAccount(accounts.facultyA)
    mockedEvent.findFirst.mockResolvedValueOnce(rejected).mockResolvedValueOnce(corrected)
    mockedCategory.mockResolvedValue({ id: 'category-a' })
    mockedField.mockResolvedValue({ id: 'field-a' })
    mockedEvent.updateMany.mockResolvedValue({ count: 1 })

    const response = await PATCH(jsonRequest({ title: 'Corrected event' }), params('event-a'))

    expect(response.status).toBe(200)
    expect(await response.json()).toMatchObject({ status: 'DRAFT', reviewNote: 'Needs correction' })
    expect(mockedEvent.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'event-a', facultyId: 'faculty-a', status: { in: ['DRAFT', 'REJECTED'] } },
      data: expect.objectContaining({ status: 'DRAFT' }),
    }))
    expect(mockedEvent.updateMany.mock.calls[0][0].data).not.toHaveProperty('reviewNote')
  })

  it('keeps published events uneditable with a 409 response', async () => {
    useAccount(accounts.facultyA)
    mockedEvent.findFirst.mockResolvedValueOnce({ ...draft, status: 'PUBLISHED' })

    const response = await PATCH(jsonRequest({ title: 'Cannot edit' }), params('event-a'))

    expect(response.status).toBe(409)
    expect(mockedEvent.updateMany).not.toHaveBeenCalled()
    expect(mockedRevalidateTag).not.toHaveBeenCalled()
  })

  it('deletes only the authorized faculty draft and does not report a zero-row delete as success', async () => {
    useAccount(accounts.facultyA)
    mockedEvent.findFirst.mockResolvedValueOnce(draft)
    const transactionDelete = jest.fn().mockResolvedValue({ count: 1 })
    const transactionClient = {
      event: { findFirst: jest.fn().mockResolvedValue(draft), deleteMany: transactionDelete },
      eventImage: { deleteMany: jest.fn().mockResolvedValue({ count: 1 }) },
    }
    mockedTransaction.mockImplementationOnce(async (callback: (tx: unknown) => Promise<unknown>) => callback(transactionClient))
    const response = await DELETE({} as never, params('event-a'))
    expect(response.status).toBe(204)
    expect(mockedRevalidateTag).not.toHaveBeenCalled()
    expect(transactionDelete).toHaveBeenCalledWith({ where: { id: 'event-a', facultyId: 'faculty-a', status: 'DRAFT' } })

    jest.clearAllMocks()
    useAccount(accounts.facultyA)
    mockedEvent.findFirst.mockResolvedValueOnce(draft).mockResolvedValueOnce({ status: 'DRAFT' })
    mockedTransaction.mockImplementation(async (callback: (tx: unknown) => Promise<unknown>) => callback({
      event: { findFirst: jest.fn().mockResolvedValue(draft), deleteMany: jest.fn().mockResolvedValue({ count: 0 }) },
      eventImage: { deleteMany: jest.fn().mockResolvedValue({ count: 1 }) },
    }))
    const noMatch = await DELETE({} as never, params('event-a'))
    expect(noMatch.status).toBe(409)
    expect(mockedRevalidateTag).not.toHaveBeenCalled()
  })

  it('submits only the authorized faculty draft with server submission time', async () => {
    useAccount(accounts.facultyA)
    mockedEvent.updateMany.mockResolvedValue({ count: 1 })
    const response = await submit({} as never, params('event-a'))
    expect(response.status).toBe(200)
    expect(mockedRevalidateTag).not.toHaveBeenCalled()
    expect(mockedEvent.updateMany).toHaveBeenCalledWith({
      where: { id: 'event-a', facultyId: 'faculty-a', status: 'DRAFT' },
      data: { status: 'PENDING', submittedAt: expect.any(Date) },
    })
  })

  it('allows platform admin submitters cross-faculty', async () => {
    useAccount(accounts.platform)
    mockedEvent.updateMany.mockResolvedValue({ count: 1 })
    const response = await submit({} as never, params('event-a'))
    expect(response.status).toBe(200)
    expect(mockedEvent.updateMany).toHaveBeenCalledWith({
      where: { id: 'event-a', status: 'DRAFT' },
      data: { status: 'PENDING', submittedAt: expect.any(Date) },
    })
    expect(mockedRevalidateTag).not.toHaveBeenCalled()
  })
})

describe('admin stats Cairo day boundaries', () => {
  it.each([
    ['winter', '2026-01-15T21:59:59.999Z', '2026-01-14T22:00:00.000Z', '2026-01-15T22:00:00.000Z'],
    ['summer', '2026-07-15T20:59:59.999Z', '2026-07-14T21:00:00.000Z', '2026-07-15T21:00:00.000Z'],
  ])('queries the Cairo %s day interval', async (_season: string, now: string, start: string, end: string) => {
    jest.useFakeTimers()
    jest.setSystemTime(new Date(now))
    useAccount(accounts.platform)
    mockedEvent.count.mockResolvedValue(0)

    try {
      const response = await adminStats()
      expect(response.status).toBe(200)
      expect(mockedEvent.count).toHaveBeenCalledWith({
        where: { AND: [{}, { startAt: { gte: new Date(start), lt: new Date(end) } }] },
      })
    } finally {
      jest.useRealTimers()
    }
  })
})

describe('review decision route handlers', () => {
  it('allows platform admin approval with PENDING condition and publication metadata', async () => {
    useAccount(accounts.sector)
    mockedEvent.updateMany.mockResolvedValue({ count: 1 })
    const response = await approve(jsonRequest({ reviewNote: 'Approved' }), params('event-a'))
    expect(response.status).toBe(200)
    expect(mockedRevalidateTag).toHaveBeenCalledWith('events', { expire: 0 })
    expect(mockedEvent.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'event-a', status: 'PENDING' },
      data: expect.objectContaining({ status: 'PUBLISHED', reviewedById: 'platform-admin-2', publishedAt: expect.any(Date), reviewedAt: expect.any(Date) }),
    }))
  })

  it('allows platform admin rejection with PENDING condition and review metadata', async () => {
    useAccount(accounts.sector)
    mockedEvent.updateMany.mockResolvedValue({ count: 1 })
    const response = await reject(jsonRequest({ reviewNote: 'Needs correction' }), params('event-a'))
    expect(response.status).toBe(200)
    expect(mockedRevalidateTag).not.toHaveBeenCalled()
    expect(mockedEvent.updateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'event-a', status: 'PENDING' },
      data: expect.objectContaining({ status: 'REJECTED', reviewedById: 'platform-admin-2', reviewedAt: expect.any(Date) }),
    }))
  })

  it('denies faculty officer approval and performs no write', async () => {
    useAccount(accounts.facultyA)
    const response = await approve(jsonRequest({}), params('event-a'))
    expect(response.status).toBe(403)
    expect(mockedEvent.updateMany).not.toHaveBeenCalled()
    expect(mockedRevalidateTag).not.toHaveBeenCalled()
  })
})

describe('events tag invalidation guards', () => {
  it('does not invalidate when approve finds the event already decided (409) or missing (404)', async () => {
    useAccount(accounts.sector)
    mockedEvent.updateMany.mockResolvedValue({ count: 0 })
    mockedEvent.findUnique.mockResolvedValue({ status: 'PUBLISHED' })
    const conflict = await approve(jsonRequest({}), params('event-a'))
    expect(conflict.status).toBe(409)
    expect(mockedRevalidateTag).not.toHaveBeenCalled()

    jest.clearAllMocks()
    useAccount(accounts.sector)
    mockedEvent.updateMany.mockResolvedValue({ count: 0 })
    mockedEvent.findUnique.mockResolvedValue(null)
    const missing = await approve(jsonRequest({}), params('event-a'))
    expect(missing.status).toBe(404)
    expect(mockedRevalidateTag).not.toHaveBeenCalled()
  })

  it('does not invalidate when reject or submit guards return 409/404', async () => {
    useAccount(accounts.sector)
    mockedEvent.updateMany.mockResolvedValue({ count: 0 })
    mockedEvent.findUnique.mockResolvedValue({ status: 'REJECTED' })
    const rejected = await reject(jsonRequest({ reviewNote: 'Late' }), params('event-a'))
    expect(rejected.status).toBe(409)
    expect(mockedRevalidateTag).not.toHaveBeenCalled()

    jest.clearAllMocks()
    useAccount(accounts.facultyA)
    mockedEvent.updateMany.mockResolvedValue({ count: 0 })
    mockedEvent.findFirst.mockResolvedValue(null)
    const submitted = await submit({} as never, params('event-a'))
    expect(submitted.status).toBe(404)
    expect(mockedRevalidateTag).not.toHaveBeenCalled()
  })
})

describe('public event route handlers', () => {
  it('requires PUBLISHED in both list queries and returns normal detail 404', async () => {
    mockedEvent.findMany.mockResolvedValue([])
    mockedEvent.count.mockResolvedValue(0)
    const listResponse = await publicList({ nextUrl: new URL('http://example.test/api/public/events') } as never)
    expect(listResponse.status).toBe(200)
    expect(mockedEvent.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { AND: [{ status: 'PUBLISHED' }, {}] } }))
    expect(mockedEvent.count).toHaveBeenCalledWith(expect.objectContaining({ where: { AND: [{ status: 'PUBLISHED' }, {}] } }))

    mockedEvent.findFirst.mockResolvedValue(null)
    const detailResponse = await publicDetail({} as never, { params: Promise.resolve({ slug: 'missing-event' }) })
    expect(detailResponse.status).toBe(404)
    expect(mockedEvent.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { slug: 'missing-event', status: 'PUBLISHED' } }))
  })
})
