import { z } from 'zod'

declare const jest: any
declare const beforeEach: any
declare const describe: any
declare const it: any
declare const expect: any

jest.mock('server-only', () => ({}))
jest.mock('next/server', () => {
  const actual = jest.requireActual('next/server')
  return { ...actual, connection: jest.fn(async () => {}) }
})
jest.mock('@/features/auth/lib/auth', () => ({ auth: jest.fn() }))
jest.mock('@/lib/prisma', () => ({ prisma: { user: { findUnique: jest.fn(), findMany: jest.fn() }, event: { updateMany: jest.fn() } } }))

import { auth } from '@/features/auth/lib/auth'
import { prisma } from '@/lib/prisma'
import { AuthError, getActor, requireActor, facultyScope } from '@/server/auth/actor'
import { buildEventWhere, buildPublicEventWhere, publicHomeEventOrderBy, publicHomeEventWhere } from '@/server/events/query'
import {
  applyReviewDecision,
  approveEventSchema,
  rejectEventSchema,
} from '@/server/events/review-decision'
import { getStaffDirectory, staffDirectorySelect } from '@/server/users/staff-directory'
import { parsePublicEventFilters, resolvePublicEventFilters } from '@/server/public-events/filters'
import { buildPublicDomainBreakdown, formatBeneficiaryTotal } from '@/server/public-home'
import { formatCairoDateRange, loadPublishedEvent, loadRelatedPublishedEvents, resolvePublicEventSlug } from '@/server/public-events/detail'
import { facultyEventsHref, matchesFacultySearch, orderFaculties, publishedCountForFaculty } from '@/features/faculties/presentation'
import { isNavigationActive, isNavigationVisible, publicActiveKey, publicNavigation } from '@/features/public/navigation'
import { assistantQuickQuestions, assistantReplies, matchAssistantReply, replyForQuickQuestion } from '@/features/assistant/assistant-data'

const mockedAuth = auth as any
const mockedFindUser = prisma.user.findUnique as any
const mockedFindUsers = prisma.user.findMany as any
const mockedUpdateMany = prisma.event.updateMany as any

beforeEach(() => {
  jest.clearAllMocks()
})

describe('staff authorization', () => {
  it('denies missing sessions and inactive users', async () => {
    mockedAuth.mockResolvedValueOnce(null)
    await expect(getActor()).resolves.toBeNull()

    mockedAuth.mockResolvedValueOnce({ user: { id: 'inactive-user' } } as never)
    mockedFindUser.mockResolvedValueOnce({ isActive: false })
    await expect(getActor()).resolves.toBeNull()
  })

  it('denies disallowed roles and faculty officers without a faculty', async () => {
    mockedAuth.mockResolvedValue({ user: { id: 'staff-1' } } as never)
    mockedFindUser.mockResolvedValue({ id: 'staff-1', email: 'staff@example.test', name: 'Staff', role: 'PLATFORM_ADMIN', facultyId: null, isActive: true })
    await expect(requireActor(['SECTOR_OFFICER'])).rejects.toMatchObject({ status: 403 })

    mockedFindUser.mockResolvedValue({ id: 'faculty-1', email: 'faculty@example.test', name: 'Faculty', role: 'FACULTY_OFFICER', facultyId: null, isActive: true })
    await expect(requireActor()).rejects.toMatchObject({ status: 403 })
  })

  it('derives faculty scope only for faculty officers', () => {
    expect(facultyScope({ role: 'FACULTY_OFFICER', facultyId: 'faculty-a' } as never)).toEqual({ facultyId: 'faculty-a' })
    expect(facultyScope({ role: 'SECTOR_OFFICER', facultyId: null } as never)).toEqual({})
    expect(facultyScope({ role: 'PLATFORM_ADMIN', facultyId: null } as never)).toEqual({})
  })

  it('allows the platform admin directory guard and denies other staff roles', async () => {
    mockedAuth.mockResolvedValue({ user: { id: 'platform-1' } } as never)
    mockedFindUser.mockResolvedValue({ id: 'platform-1', email: 'platform@example.test', name: 'Platform', role: 'PLATFORM_ADMIN', facultyId: null, isActive: true })
    await expect(requireActor(['PLATFORM_ADMIN'])).resolves.toMatchObject({ role: 'PLATFORM_ADMIN' })

    mockedFindUser.mockResolvedValue({ id: 'sector-1', email: 'sector@example.test', name: 'Sector', role: 'SECTOR_OFFICER', facultyId: null, isActive: true })
    await expect(requireActor(['PLATFORM_ADMIN'])).rejects.toMatchObject({ status: 403 })
  })
})

describe('platform staff directory query', () => {
  it('selects only displayed staff fields and restricts roles in Prisma', async () => {
    mockedFindUsers.mockResolvedValueOnce([])
    await expect(getStaffDirectory(prisma as never)).resolves.toEqual([])
    expect(mockedFindUsers).toHaveBeenCalledWith({
      where: { role: { in: ['PLATFORM_ADMIN', 'SECTOR_OFFICER', 'FACULTY_OFFICER'] } },
      orderBy: { name: 'asc' },
      select: staffDirectorySelect,
    })
    expect(staffDirectorySelect).not.toHaveProperty('passwordHash')
  })
})

describe('public event filter parsing and scope', () => {
  it('keeps homepage queries published-only and distinguishes missing beneficiary totals', () => {
    expect(publicHomeEventWhere).toEqual({ status: 'PUBLISHED' })
    expect(publicHomeEventOrderBy).toEqual([{ publishedAt: 'desc' }, { id: 'desc' }])
    expect(formatBeneficiaryTotal(null)).toBe('لا توجد بيانات مسجلة')
    expect(formatBeneficiaryTotal(0)).toBe('0 مستفيد')
  })
  it('keeps zero domains visible and rounds non-zero percentages to 100', () => {
    const domains = [{ id: 'health', slug: 'health', name: 'صحي' }, { id: 'education', slug: 'education', name: 'تعليمي' }, { id: 'empty', slug: 'empty', name: 'فارغ' }]
    expect(buildPublicDomainBreakdown(domains, [{ categoryId: 'health', _count: { _all: 2 } }])).toEqual([
      { id: 'health', slug: 'health', name: 'صحي', count: 2, percentage: 100 },
      { id: 'education', slug: 'education', name: 'تعليمي', count: 0, percentage: 0 },
      { id: 'empty', slug: 'empty', name: 'فارغ', count: 0, percentage: 0 },
    ])
    const allZero = buildPublicDomainBreakdown(domains, [])
    expect(allZero.every((domain) => domain.count === 0 && domain.percentage === 0)).toBe(true)
    const rounded = buildPublicDomainBreakdown(domains, [{ categoryId: 'health', _count: { _all: 1 } }, { categoryId: 'education', _count: { _all: 1 } }])
    expect(rounded.reduce((sum, domain) => sum + domain.percentage, 0)).toBe(100)
  })
  it('defaults malformed, repeated, and unsupported URL values safely', () => {
    const filters = parsePublicEventFilters(new URLSearchParams('q=  seminar  &q=ignored&page=nope&scope=unknown&sort=bad'))
    expect(filters).toEqual({ q: 'seminar', faculty: '', domain: '', scope: 'upcoming', page: 1, sort: 'startAt_ASC' })
  })

  it('builds combined filters with date scope and mandatory PUBLISHED', () => {
    const filters = parsePublicEventFilters(new URLSearchParams('q=research&faculty=education&domain=health&scope=past'))
    expect(buildPublicEventWhere(filters, new Date('2030-01-02T00:00:00Z'))).toEqual({
      AND: [
        { status: 'PUBLISHED' },
        { OR: [{ title: { contains: 'research', mode: 'insensitive' } }, { summary: { contains: 'research', mode: 'insensitive' } }] },
        { faculty: { slug: 'education' } },
        { category: { slug: 'health' } },
        { endAt: { lt: new Date('2030-01-02T00:00:00Z') } },
      ],
    })
  })

  it('falls back to latest published events when the default upcoming scope is empty', () => {
    const filters = parsePublicEventFilters(new URLSearchParams('q=workshop&page=3'))
    expect(resolvePublicEventFilters(filters, 0, false)).toEqual({
      filters: { q: 'workshop', faculty: '', domain: '', scope: 'all', page: 1, sort: 'startAt_DESC' },
      fellBackToAll: true,
    })
  })

  it('does not fall back when upcoming events exist or scope was chosen explicitly', () => {
    const filters = parsePublicEventFilters(new URLSearchParams())
    expect(resolvePublicEventFilters(filters, 2, false)).toEqual({ filters, fellBackToAll: false })
    expect(resolvePublicEventFilters(filters, 0, true)).toEqual({ filters, fellBackToAll: false })
    const past = parsePublicEventFilters(new URLSearchParams('scope=past'))
    expect(resolvePublicEventFilters(past, 0, false)).toEqual({ filters: past, fellBackToAll: false })
  })

  it('includes currently running events in upcoming scope', () => {
    const filters = parsePublicEventFilters(new URLSearchParams('scope=upcoming'))
    expect(buildPublicEventWhere(filters, new Date('2030-01-02T00:00:00Z'))).toEqual({ AND: [{ status: 'PUBLISHED' }, { endAt: { gte: new Date('2030-01-02T00:00:00Z') } }] })
  })
})

describe('public event detail loader', () => {
  it('formats same-day and multi-day dates in Cairo', () => {
    expect(formatCairoDateRange('2030-01-02T08:00:00Z', '2030-01-02T10:30:00Z')).toContain('١٠:٠٠')
    expect(formatCairoDateRange('2030-01-02T08:00:00Z', '2030-01-03T10:30:00Z')).toContain('٠٣')
  })

  it('requires PUBLISHED for detail and related-event queries', () => {
    const fakePrisma = { event: { findFirst: jest.fn(), findMany: jest.fn() } } as never
    void loadPublishedEvent(fakePrisma, 'published-slug')
    void loadRelatedPublishedEvents(fakePrisma, 'health', 'current-event')
    expect((fakePrisma as any).event.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { slug: 'published-slug', status: 'PUBLISHED' } }))
    expect((fakePrisma as any).event.findMany).toHaveBeenCalledWith(expect.objectContaining({ where: { status: 'PUBLISHED', id: { not: 'current-event' }, category: { slug: 'health' } }, take: 3 }))
  })

  it('keeps Arabic and ASCII slugs exact between the card target and detail lookup', () => {
    const fakePrisma = { event: { findFirst: jest.fn().mockResolvedValue(null) } } as never
    const arabicSlug = 'ورشة-الابتكار-2025'
    void loadPublishedEvent(fakePrisma, arabicSlug)
    expect((fakePrisma as any).event.findFirst).toHaveBeenCalledWith(expect.objectContaining({ where: { slug: arabicSlug, status: 'PUBLISHED' } }))

    const asciiSlug = 'innovation-workshop-2025'
    void loadPublishedEvent(fakePrisma, asciiSlug)
    expect((fakePrisma as any).event.findFirst).toHaveBeenLastCalledWith(expect.objectContaining({ where: { slug: asciiSlug, status: 'PUBLISHED' } }))
  })

  it('decodes encoded slugs once and rejects malformed encoding', () => {
    const arabicSlug = 'ورشة-الابتكار-2025'
    expect(resolvePublicEventSlug(encodeURIComponent(arabicSlug))).toBe(arabicSlug)
    expect(resolvePublicEventSlug(arabicSlug)).toBe(arabicSlug)
    expect(resolvePublicEventSlug('innovation-workshop-2025')).toBe('innovation-workshop-2025')
    expect(resolvePublicEventSlug('%E0%A4%A')).toBeNull()
  })
})

describe('public faculty directory presentation', () => {
  it('uses published-only grouped count data and faculty filter links', () => {
    const grouped = [{ facultyId: 'faculty-a', _count: { _all: 2 } }, { facultyId: 'faculty-b', _count: { _all: 0 } }]
    expect(publishedCountForFaculty('faculty-a', grouped.map((item) => ({ facultyId: item.facultyId, _count: { facultyId: item._count._all } })))).toBe(2)
    expect(publishedCountForFaculty('faculty-b', grouped.map((item) => ({ facultyId: item.facultyId, _count: { facultyId: item._count._all } })))).toBe(0)
    expect(facultyEventsHref('كلية-التربية')).toBe('/events?faculty=%D9%83%D9%84%D9%8A%D8%A9-%D8%A7%D9%84%D8%AA%D8%B1%D8%A8%D9%8A%D8%A9&scope=all')
  })

  it('matches Arabic faculty names and keeps seeded order with unknown fallback', () => {
    expect(matchesFacultySearch('كلية التربية', 'تربية')).toBe(true)
    expect(matchesFacultySearch('كلية التربية', 'طب')).toBe(false)
    expect(orderFaculties([{ slug: 'unknown' }, { slug: 'education' }, { slug: 'medicine' }]).map((faculty) => faculty.slug)).toEqual(['medicine', 'education', 'unknown'])
  })
})

describe('public navigation presentation', () => {
  it('covers all canned assistant buttons, typed topics, blank input, and fallback', () => {
    expect(assistantQuickQuestions).toHaveLength(6)
    assistantQuickQuestions.forEach((question) => expect(replyForQuickQuestion(question.key)).not.toBe(assistantReplies.fallback))
    expect(matchAssistantReply('كيف أضيف فعالية؟')).toBe(assistantReplies.add)
    expect(matchAssistantReply('كيف تتم المراجعة؟')).toBe(assistantReplies.review)
    expect(matchAssistantReply('أين الأرشيف؟')).toBe(assistantReplies.archive)
    expect(matchAssistantReply('ما التقارير والإحصائيات؟')).toBe(assistantReplies.reports)
    expect(matchAssistantReply('أين الكليات؟')).toBe(assistantReplies.faculties)
    expect(matchAssistantReply('ما خدمات المنصة؟')).toBe(assistantReplies.services)
    expect(matchAssistantReply('مرحبًا')).toBe(assistantReplies.help)
    expect(matchAssistantReply('   ')).toBeNull()
    expect(matchAssistantReply('سؤال غير معروف')).toBe(assistantReplies.fallback)
  })
  it('marks detail pages as events and keeps Archive and Reports out of public navigation', () => {
    expect(isNavigationActive('events', 'events')).toBe(true)
    expect(publicNavigation.find((item) => item.key === 'assistant')).toEqual(expect.objectContaining({ href: '/assistant' }))
    expect(isNavigationActive('assistant', 'assistant')).toBe(true)
    expect(publicNavigation.map((item) => item.key)).not.toEqual(expect.arrayContaining(['archive', 'reports']))
  })

  it('derives the same active navigation key the public pages used to pass explicitly', () => {
    expect(publicActiveKey('/')).toBe('home')
    expect(publicActiveKey('/events')).toBe('events')
    expect(publicActiveKey('/events/some-event')).toBe('events')
    expect(publicActiveKey('/faculties')).toBe('faculties')
    expect(publicActiveKey('/assistant')).toBe('assistant')
    expect(publicActiveKey('/does-not-exist')).toBe('home')
    expect(publicActiveKey(null)).toBe('home')
  })

  it('shows staff actions only for eligible roles', () => {
    const create = publicNavigation.find((item) => item.key === 'create')!
    const admin = publicNavigation.find((item) => item.key === 'admin')!
    expect(isNavigationVisible(create, 'FACULTY_OFFICER')).toBe(true)
    expect(isNavigationVisible(create, 'SECTOR_OFFICER')).toBe(false)
    expect(isNavigationVisible(admin, null)).toBe(false)
    expect(isNavigationVisible(admin, 'PLATFORM_ADMIN')).toBe(true)
  })
})

describe('event query and public visibility rules', () => {
  it('builds faculty-scoped admin filters and preserves cross-faculty staff scope', () => {
    expect(buildEventWhere({ faculty: 'education', status: 'DRAFT' })).toEqual({
      AND: [{ faculty: { slug: 'education' } }, { status: 'DRAFT' }],
    })
    expect(buildEventWhere({})).toEqual({})
  })

  it('requires PUBLISHED for public list and detail query inputs', () => {
    expect(buildEventWhere({ status: 'PUBLISHED' })).toEqual({ AND: [{ status: 'PUBLISHED' }] })
  })
})

describe('review state transitions', () => {
  it('validates optional approval notes, required rejection notes, and unknown fields', () => {
    expect(approveEventSchema.parse({ reviewNote: '  ok  ' })).toEqual({ reviewNote: 'ok' })
    expect(approveEventSchema.parse({})).toEqual({ reviewNote: null })
    expect(() => approveEventSchema.parse({ unexpected: true })).toThrow(z.ZodError)
    expect(() => rejectEventSchema.parse({ reviewNote: '   ' })).toThrow(z.ZodError)
    expect(rejectEventSchema.parse({ reviewNote: '  السبب  ' })).toEqual({ reviewNote: 'السبب' })
  })

  it('uses PENDING in the real update condition and applies approval metadata', async () => {
    mockedUpdateMany.mockResolvedValueOnce({ count: 1 })
    await applyReviewDecision(prisma as never, { eventId: 'event-a', reviewerId: 'sector-1', decision: 'approve', reviewNote: 'ok' })
    expect(mockedUpdateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'event-a', status: 'PENDING' },
      data: expect.objectContaining({ status: 'PUBLISHED', reviewedById: 'sector-1', reviewNote: 'ok', publishedAt: expect.any(Date), reviewedAt: expect.any(Date) }),
    }))
  })

  it('uses PENDING in the real reject condition and requires rejection state metadata', async () => {
    mockedUpdateMany.mockResolvedValueOnce({ count: 1 })
    await applyReviewDecision(prisma as never, { eventId: 'event-b', reviewerId: 'sector-1', decision: 'reject', reviewNote: 'missing details' })
    expect(mockedUpdateMany).toHaveBeenCalledWith(expect.objectContaining({
      where: { id: 'event-b', status: 'PENDING' },
      data: expect.objectContaining({ status: 'REJECTED', reviewedById: 'sector-1', reviewNote: 'missing details', reviewedAt: expect.any(Date) }),
    }))
    expect(mockedUpdateMany.mock.calls[0][0].data).not.toHaveProperty('publishedAt')
  })
})
