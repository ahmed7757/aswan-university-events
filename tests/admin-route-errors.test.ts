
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
  verifyCoverReceipt: jest.fn(),
}))
jest.mock('@/server/uploads/cloudinary', () => ({ uploadCover: jest.fn() }))
jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findUnique: jest.fn() },
    faculty: { findUnique: jest.fn() },
    category: { findMany: jest.fn(), findUnique: jest.fn() },
    communityField: { findMany: jest.fn(), findUnique: jest.fn() },
    event: {
      count: jest.fn(),
      findFirst: jest.fn(),
      findMany: jest.fn(),
      findUnique: jest.fn(),
      updateMany: jest.fn(),
    },
    $transaction: jest.fn(),
  },
}))

import { z } from 'zod'
import { auth } from '@/features/auth/lib/auth'
import { prisma } from '@/lib/prisma'
import { AuthError } from '@/server/auth/actor'
import { handleAdminRouteError } from '@/server/http/errors'
import { GET as adminStats } from '@/../app/api/admin/stats/route'
import { GET as eventOptions } from '@/../app/api/admin/event-options/route'
import { POST as approve } from '@/../app/api/admin/events/[id]/approve/route'
import { POST as reject } from '@/../app/api/admin/events/[id]/reject/route'
import { POST as submit } from '@/../app/api/admin/events/[id]/submit/route'
import { POST as uploadCoverRoute } from '@/../app/api/admin/uploads/cover/route'
import { GET as adminEvents, POST as createEvent } from '@/../app/api/admin/events/route'
import {
  GET as adminEvent,
  PATCH as updateEvent,
  DELETE as deleteEvent,
} from '@/../app/api/admin/events/[id]/route'
import { uploadCover } from '@/server/uploads/cloudinary'

const mockedAuth = auth as jest.Mock
const mockedUser = prisma.user.findUnique as jest.Mock
const mockedPrisma = prisma as unknown as Record<string, Record<string, jest.Mock>>
const mockedUploadCover = uploadCover as jest.Mock

const accounts = {
  facultyA: { id: 'faculty-officer-a', email: 'a@example.test', name: 'Faculty A', role: 'FACULTY_OFFICER', facultyId: 'faculty-a', isActive: true },
  facultyNoFaculty: { id: 'faculty-officer-none', email: 'none@example.test', name: 'No Faculty', role: 'FACULTY_OFFICER', facultyId: null, isActive: true },
  sector: { id: 'platform-admin-2', email: 'platform2@example.test', name: 'Platform Two', role: 'PLATFORM_ADMIN', facultyId: null, isActive: true },
  platform: { id: 'platform-admin', email: 'platform@example.test', name: 'Platform', role: 'PLATFORM_ADMIN', facultyId: null, isActive: true },
  inactive: { id: 'inactive-user', email: 'inactive@example.test', name: 'Inactive', role: 'PLATFORM_ADMIN', facultyId: null, isActive: false },
}

function useAccount(account: typeof accounts[keyof typeof accounts]) {
  mockedAuth.mockResolvedValue({ user: { id: account.id } } as never)
  mockedUser.mockResolvedValue(account)
}

function params(id: string) {
  return { params: Promise.resolve({ id }) }
}

let consoleError: jest.SpyInstance

beforeEach(() => {
  jest.clearAllMocks()
  consoleError = jest.spyOn(console, 'error').mockImplementation(() => {})
})

afterEach(() => {
  consoleError.mockRestore()
})

describe('handleAdminRouteError', () => {
  const baseOptions = {
    logMessage: 'Error doing thing:',
    unexpected: { code: 'INTERNAL_SERVER_ERROR', message: 'Failed to do thing', status: 500 },
  }

  it('maps AuthError 401/403 to UNAUTHORIZED/FORBIDDEN with headers preserved', async () => {
    const unauthorized = handleAdminRouteError(new AuthError(401, 'غير مصرح'), {
      ...baseOptions,
      headers: { 'Cache-Control': 'private, no-store' },
    })
    expect(unauthorized.status).toBe(401)
    expect(unauthorized.headers.get('cache-control')).toBe('private, no-store')
    expect(await unauthorized.json()).toEqual({ error: { code: 'UNAUTHORIZED', message: 'غير مصرح' } })

    const forbidden = handleAdminRouteError(new AuthError(403, 'غير مسموح'), baseOptions)
    expect(forbidden.status).toBe(403)
    expect(forbidden.headers.get('cache-control')).toBeNull()
    expect(await forbidden.json()).toEqual({ error: { code: 'FORBIDDEN', message: 'غير مسموح' } })
    expect(consoleError).not.toHaveBeenCalled()
  })

  it('maps ZodError issues to fields, preserving empty-path handling per handler', async () => {
    const schema = z.object({ title: z.string().min(3) })
    const result = schema.safeParse({ title: 'x' })
    if (result.success) throw new Error('expected validation failure')

    const response = handleAdminRouteError(result.error, {
      ...baseOptions,
      validation: { message: 'Invalid event data' },
    })
    expect(response.status).toBe(400)
    const body = await response.json()
    expect(body.error.code).toBe('VALIDATION_ERROR')
    expect(body.error.message).toBe('Invalid event data')
    expect(Object.keys(body.error.fields)).toEqual(['title'])

    // Review handlers used 'reviewNote' for an empty issue path.
    const rootResult = z.string().safeParse(42)
    if (rootResult.success) throw new Error('expected validation failure')
    const reviewResponse = handleAdminRouteError(rootResult.error, {
      ...baseOptions,
      validation: { message: 'Invalid review data', fallbackField: 'reviewNote' },
    })
    expect(Object.keys((await reviewResponse.json()).error.fields)).toEqual(['reviewNote'])

    // Other handlers kept the empty string as the field key.
    const plainResponse = handleAdminRouteError(rootResult.error, {
      ...baseOptions,
      validation: { message: 'Invalid event data' },
    })
    expect(Object.keys((await plainResponse.json()).error.fields)).toEqual([''])
  })

  it('falls through to the unexpected response when the handler had no Zod handling', async () => {
    const rootResult = z.string().safeParse(42)
    if (rootResult.success) throw new Error('expected validation failure')

    const response = handleAdminRouteError(rootResult.error, {
      logMessage: 'Error uploading cover:',
      headers: { 'Cache-Control': 'no-store' },
      unexpected: { code: 'UPLOAD_FAILED', message: 'تعذر رفع الصورة', status: 502 },
    })
    expect(response.status).toBe(502)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(await response.json()).toEqual({ error: { code: 'UPLOAD_FAILED', message: 'تعذر رفع الصورة' } })
    expect(consoleError).toHaveBeenCalledWith('[admin-route] Error uploading cover:', expect.objectContaining({ message: rootResult.error.message }))
  })

  it('logs and maps unexpected errors with the handler code, message and status', async () => {
    const failure = new Error('database unavailable')
    const response = handleAdminRouteError(failure, baseOptions)
    expect(response.status).toBe(500)
    expect(await response.json()).toEqual({
      error: { code: 'INTERNAL_SERVER_ERROR', message: 'Failed to do thing' },
    })
    expect(consoleError).toHaveBeenCalledWith('[admin-route] Error doing thing:', expect.objectContaining({ message: failure.message }))
  })

  it('rethrows prerender interruptions only when the handler opted in, after AuthError', () => {
    const interruption = Object.assign(new Error('bail out of prerendering'), {
      digest: 'NEXT_PRERENDER_INTERRUPTED',
    })
    expect(() =>
      handleAdminRouteError(interruption, { ...baseOptions, rethrowPrerenderInterruption: true }),
    ).toThrow(interruption)

    const response = handleAdminRouteError(interruption, baseOptions)
    expect(response.status).toBe(500)
  })
})

describe('admin handlers keep identical responses and permission decisions', () => {
  it('returns 401 for anonymous and inactive actors on stats, with no cache header', async () => {
    mockedAuth.mockResolvedValue(null)
    const anonymous = await adminStats()
    expect(anonymous.status).toBe(401)
    expect(anonymous.headers.get('cache-control')).toBeNull()
    expect(await anonymous.json()).toEqual({ error: { code: 'UNAUTHORIZED', message: 'غير مصرح' } })
    expect(mockedPrisma.event.count).not.toHaveBeenCalled()

    jest.clearAllMocks()
    useAccount(accounts.inactive)
    const inactive = await adminStats()
    expect(inactive.status).toBe(401)
    expect(mockedPrisma.event.count).not.toHaveBeenCalled()
  })

  it('maps an unexpected stats failure to the same 500 body and log line', async () => {
    useAccount(accounts.platform)
    mockedPrisma.event.count.mockRejectedValue(new Error('database unavailable'))
    const response = await adminStats()
    expect(response.status).toBe(500)
    expect(await response.json()).toEqual({
      error: { code: 'INTERNAL_SERVER_ERROR', message: 'Failed to fetch stats' },
    })
    expect(consoleError).toHaveBeenCalledWith('[admin-route] Error fetching stats:', expect.objectContaining({ name: 'Error' }))
  })

  it('denies faculty approval and submission by the wrong role before any write', async () => {
    useAccount(accounts.facultyA)
    const approval = await approve({ json: async () => ({}) } as never, params('event-a'))
    expect(approval.status).toBe(403)
    expect(approval.headers.get('cache-control')).toBe('private, no-store')
    expect(await approval.json()).toEqual({ error: { code: 'FORBIDDEN', message: 'غير مسموح' } })
    expect(mockedPrisma.event.updateMany).not.toHaveBeenCalled()

    jest.clearAllMocks()
    useAccount(accounts.facultyNoFaculty)
    const submission = await submit({} as never, params('event-a'))
    expect(submission.status).toBe(403)
    expect(mockedPrisma.event.updateMany).not.toHaveBeenCalled()
  })

  it('denies a faculty officer without a faculty before any write', async () => {
    useAccount(accounts.facultyNoFaculty)
    const submission = await submit({} as never, params('event-a'))
    expect(submission.status).toBe(403)
    expect(await submission.json()).toEqual({ error: { code: 'FORBIDDEN', message: 'غير مسموح' } })
    expect(mockedPrisma.event.updateMany).not.toHaveBeenCalled()
  })

  it('keeps the review validation response for a missing rejection note', async () => {
    useAccount(accounts.sector)
    const response = await reject({ json: async () => ({}) } as never, params('event-a'))
    expect(response.status).toBe(400)
    expect(response.headers.get('cache-control')).toBe('private, no-store')
    const body = await response.json()
    expect(body.error.code).toBe('VALIDATION_ERROR')
    expect(body.error.message).toBe('Invalid review data')
    expect(Object.keys(body.error.fields)).toContain('reviewNote')
    expect(mockedPrisma.event.updateMany).not.toHaveBeenCalled()
  })

  it('keeps event-options forbidden when the actor faculty no longer exists', async () => {
    useAccount(accounts.facultyA)
    mockedPrisma.faculty.findUnique.mockResolvedValue(null)
    mockedPrisma.category.findMany.mockResolvedValue([])
    mockedPrisma.communityField.findMany.mockResolvedValue([])
    const response = await eventOptions()
    expect(response.status).toBe(403)
    expect(response.headers.get('cache-control')).toBe('private, no-store')
    expect(await response.json()).toEqual({ error: { code: 'FORBIDDEN', message: 'غير مسموح' } })
  })
})

describe('remaining admin handler error paths', () => {
  it('returns 502 UPLOAD_FAILED with the no-store header when the cover upload fails', async () => {
    useAccount(accounts.facultyA)
    mockedUploadCover.mockRejectedValue(new Error('storage unavailable'))
    const png = new File(
      [new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])],
      'cover.png',
      { type: 'image/png' },
    )
    const formData = new FormData()
    formData.append('file', png)

    const response = await uploadCoverRoute({ formData: async () => formData } as never)

    expect(response.status).toBe(502)
    expect(response.headers.get('cache-control')).toBe('no-store')
    expect(await response.json()).toEqual({
      error: { code: 'UPLOAD_FAILED', message: 'تعذر رفع الصورة' },
    })
    expect(consoleError).toHaveBeenCalledWith('[admin-route] Error uploading cover:', expect.objectContaining({ name: 'Error' }))
  })

  it('rethrows a prerender interruption from admin events POST instead of responding', async () => {
    useAccount(accounts.facultyA)
    const interruption = Object.assign(new Error('bail out of prerendering'), {
      digest: 'NEXT_PRERENDER_INTERRUPTED',
    })

    await expect(
      createEvent({ json: async () => { throw interruption } } as never),
    ).rejects.toThrow(interruption)
  })

  it('rethrows a prerender interruption from admin events GET instead of responding', async () => {
    useAccount(accounts.platform)
    const interruption = Object.assign(new Error('bail out of prerendering'), {
      digest: 'NEXT_PRERENDER_INTERRUPTED',
    })
    mockedPrisma.event.findMany.mockRejectedValue(interruption)
    mockedPrisma.event.count.mockResolvedValue(0)

    await expect(
      adminEvents({ nextUrl: new URL('http://localhost/api/admin/events') } as never),
    ).rejects.toThrow(interruption)
  })

  it('returns 401 UNAUTHORIZED with private headers and no database call for admin event GET', async () => {
    mockedAuth.mockResolvedValue(null)

    const response = await adminEvent({} as never, params('event-a'))

    expect(response.status).toBe(401)
    expect(response.headers.get('cache-control')).toBe('private, no-store')
    expect(await response.json()).toEqual({
      error: { code: 'UNAUTHORIZED', message: 'غير مصرح' },
    })
    expect(mockedPrisma.event.findFirst).not.toHaveBeenCalled()
  })

  it('returns 400 VALIDATION_ERROR with the empty-string field path for admin event PATCH', async () => {
    useAccount(accounts.facultyA)
    mockedPrisma.event.findFirst.mockResolvedValue({
      id: 'event-a',
      facultyId: 'faculty-a',
      categoryId: 'category-a',
      fieldId: 'field-a',
      status: 'DRAFT',
    })

    const response = await updateEvent(
      { json: async () => 'not-an-object' } as never,
      params('event-a'),
    )

    expect(response.status).toBe(400)
    expect(response.headers.get('cache-control')).toBe('private, no-store')
    const body = await response.json()
    expect(body.error.code).toBe('VALIDATION_ERROR')
    expect(body.error.message).toBe('Invalid event data')
    expect(Object.keys(body.error.fields)).toEqual([''])
    expect(mockedPrisma.event.updateMany).not.toHaveBeenCalled()
  })

  it('returns its own 500 body with private headers for an unexpected admin event DELETE failure', async () => {
    useAccount(accounts.facultyA)
    mockedPrisma.event.findFirst.mockRejectedValue(new Error('database unavailable'))

    const response = await deleteEvent({} as never, params('event-a'))

    expect(response.status).toBe(500)
    expect(response.headers.get('cache-control')).toBe('private, no-store')
    expect(await response.json()).toEqual({
      error: { code: 'INTERNAL_SERVER_ERROR', message: 'Failed to delete event' },
    })
    expect(consoleError).toHaveBeenCalledWith('[admin-route] Error deleting event:', expect.objectContaining({ name: 'Error' }))
  })
})
