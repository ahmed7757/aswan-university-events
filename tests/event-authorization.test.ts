jest.mock('@/features/auth/lib/auth', () => ({ auth: jest.fn() }))
jest.mock('server-only', () => ({}))
jest.mock('next/cache', () => ({ revalidateTag: jest.fn(), cacheLife: jest.fn(), cacheTag: jest.fn() }))
jest.mock('next/server', () => {
  const actual = jest.requireActual('next/server')
  return { ...actual, connection: jest.fn(async () => {}) }
})
jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findUnique: jest.fn() },
    event: {
      create: jest.fn(), findFirst: jest.fn(), findUnique: jest.fn(), updateMany: jest.fn(),
      deleteMany: jest.fn(), delete: jest.fn(),
    },
    category: { findUnique: jest.fn() },
    $transaction: jest.fn(),
  },
}))

import { auth } from '@/features/auth/lib/auth'
import { prisma } from '@/lib/prisma'
import { POST as createEvent } from '../app/api/admin/events/route'
import { PATCH as editEvent, DELETE as deleteEvent } from '../app/api/admin/events/[id]/route'
import { POST as submitEvent } from '../app/api/admin/events/[id]/submit/route'
import { POST as approveEvent } from '../app/api/admin/events/[id]/approve/route'
import { POST as rejectEvent } from '../app/api/admin/events/[id]/reject/route'

declare const jest: any
declare const beforeEach: any
declare const it: any
declare const expect: any

const mockedAuth = auth as any
const mockedUser = prisma.user.findUnique as any
const mockedEvent = prisma.event as any

function setActor(role: string, facultyId: string | null = null, isActive = true) {
  mockedAuth.mockResolvedValue({ user: { id: 'actor-1' } })
  mockedUser.mockResolvedValue({
    id: 'actor-1', email: 'actor@example.test', name: 'Actor', role, facultyId, isActive,
  })
}

function routeContext(id = 'event-1') {
  return { params: Promise.resolve({ id }) } as any
}

function request(body: unknown = {}) {
  return { json: async () => body } as any
}

beforeEach(() => {
  jest.clearAllMocks()
})

it('requires an active faculty officer to create, and rejects a different faculty without writing', async () => {
  setActor('SECTOR_OFFICER')
  let response = await createEvent(request())
  expect(response.status).toBe(403)
  expect(mockedEvent.create).not.toHaveBeenCalled()

  setActor('FACULTY_OFFICER', 'faculty-a')
  response = await createEvent(request({
    title: 'Event', description: 'Description', facultyId: 'faculty-b', categoryId: 'category-a',
    format: 'ONLINE', startAt: '2030-01-01T10:00:00.000Z', endAt: '2030-01-01T11:00:00.000Z',
    status: 'DRAFT', coverReceipt: 'unused',
  }))
  expect(response.status).toBe(400)
  expect(mockedEvent.create).not.toHaveBeenCalled()
})

it('denies edits and deletes outside the actor faculty or outside allowed statuses', async () => {
  setActor('FACULTY_OFFICER', 'faculty-a')
  mockedEvent.findFirst.mockResolvedValueOnce(null)
  let response: any = await editEvent(request({ title: 'Changed' }), routeContext())
  expect(response.status).toBe(404)
  expect(mockedEvent.updateMany).not.toHaveBeenCalled()

  mockedEvent.findFirst.mockResolvedValueOnce({ id: 'event-1', status: 'PENDING' })
  response = await deleteEvent(request(), routeContext())
  expect(response.status).toBe(409)
  expect(prisma.$transaction).not.toHaveBeenCalled()
})

it('submits only a current-faculty draft and keeps the status transition conditional', async () => {
  setActor('FACULTY_OFFICER', 'faculty-a')
  mockedEvent.updateMany.mockResolvedValueOnce({ count: 0 })
  mockedEvent.findFirst.mockResolvedValueOnce({ status: 'REJECTED' })
  const response = await submitEvent(request(), routeContext())
  expect(response.status).toBe(409)
  expect(mockedEvent.updateMany).toHaveBeenCalledWith({
    where: { id: 'event-1', facultyId: 'faculty-a', status: 'DRAFT' },
    data: expect.objectContaining({ status: 'PENDING' }),
  })
})

it('restricts approval and rejection to sector officers and PENDING events', async () => {
  setActor('FACULTY_OFFICER', 'faculty-a')
  let response = await approveEvent(request({}), routeContext())
  expect(response.status).toBe(403)
  expect(mockedEvent.updateMany).not.toHaveBeenCalled()

  setActor('SECTOR_OFFICER')
  mockedEvent.updateMany.mockResolvedValueOnce({ count: 0 })
  mockedEvent.findUnique.mockResolvedValueOnce({ status: 'DRAFT' })
  response = await rejectEvent(request({ reviewNote: 'No' }), routeContext())
  expect(response.status).toBe(409)
  expect(mockedEvent.updateMany).toHaveBeenCalledWith(expect.objectContaining({
    where: { id: 'event-1', status: 'PENDING' },
    data: expect.objectContaining({ status: 'REJECTED' }),
  }))
})
