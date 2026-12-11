import { z } from 'zod'

declare const jest: any
declare const beforeEach: any
declare const describe: any
declare const it: any
declare const expect: any

jest.mock('@/features/auth/lib/auth', () => ({ auth: jest.fn() }))
jest.mock('@/lib/prisma', () => ({ prisma: { user: { findUnique: jest.fn(), findMany: jest.fn() }, event: { updateMany: jest.fn() } } }))

import { auth } from '@/features/auth/lib/auth'
import { prisma } from '@/lib/prisma'
import { AuthError, getActor, requireActor, facultyScope } from '@/server/auth/actor'
import { buildEventWhere } from '@/features/events/lib/event-query'
import {
  applyReviewDecision,
  approveEventSchema,
  rejectEventSchema,
} from '@/server/events/review-decision'
import { getStaffDirectory, staffDirectorySelect } from '@/server/users/staff-directory'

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
