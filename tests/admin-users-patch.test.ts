jest.mock('server-only', () => ({}))
jest.mock('bcrypt', () => ({ hash: jest.fn(async () => 'hashed'), compare: jest.fn(async () => true) }))
jest.mock('next/server', () => {
  const actual = jest.requireActual('next/server')
  return { ...actual, connection: jest.fn(async () => {}) }
})
jest.mock('@/features/auth/lib/auth', () => ({ auth: jest.fn() }))
jest.mock('@/lib/prisma', () => ({
  prisma: {
    user: { findUnique: jest.fn(), count: jest.fn(), update: jest.fn() },
  },
}))

import { auth } from '@/features/auth/lib/auth'
import { prisma } from '@/lib/prisma'
import { PATCH } from '@/../app/api/admin/users/[id]/route'

const mockedAuth = auth as jest.Mock
const user = prisma.user as unknown as Record<string, jest.Mock>

const admin = { id: 'admin-1', email: 'admin@aswan.edu.eg', name: 'مدير المنصة', role: 'PLATFORM_ADMIN', facultyId: null, isActive: true }
const officer = { id: 'officer-1', email: 'officer@aswan.edu.eg', name: 'مسؤول كلية التربية', role: 'FACULTY_OFFICER', facultyId: 'fac-1', isActive: true }

function asActor(actor: { id: string; email: string; name: string; role: string; facultyId: string | null; isActive: boolean }) {
  mockedAuth.mockResolvedValue({ user: { id: actor.id } })
  user.findUnique.mockImplementation(async ({ where }: { where: { id: string } }) =>
    where.id === actor.id ? actor : where.id === admin.id ? admin : officer,
  )
}
const req = (body: unknown) => ({ json: async () => body }) as never
const params = (id: string) => ({ params: Promise.resolve({ id }) })

beforeEach(() => jest.clearAllMocks())

describe('PATCH /api/admin/users/[id] protections', () => {
  it('rejects a faculty officer actor with 403', async () => {
    asActor(officer)
    const res = await PATCH(req({ name: 'x' }), params(officer.id))
    expect(res.status).toBe(403)
  })

  it('refuses deactivating the seeded admin', async () => {
    asActor({ ...admin, id: 'admin-2', email: 'other@aswan.edu.eg' })
    const res = await PATCH(req({ isActive: false }), params(admin.id))
    expect(res.status).toBe(403)
    expect(user.update).not.toHaveBeenCalled()
  })

  it('refuses changing the seeded admin role', async () => {
    asActor({ ...admin, id: 'admin-2', email: 'other@aswan.edu.eg' })
    const res = await PATCH(req({ role: 'FACULTY_OFFICER', facultyId: 'fac-1' }), params(admin.id))
    expect(res.status).toBe(403)
  })

  it('refuses changing own role or active state', async () => {
    asActor(admin)
    expect((await PATCH(req({ isActive: false }), params(admin.id))).status).toBe(403)
    expect((await PATCH(req({ role: 'FACULTY_OFFICER', facultyId: 'fac-1' }), params(admin.id))).status).toBe(403)
  })

  it('refuses demoting the last active platform admin', async () => {
    const other = { ...admin, id: 'admin-2', email: 'other@aswan.edu.eg' }
    asActor(other)
    user.findUnique.mockImplementation(async ({ where }: { where: { id: string } }) =>
      where.id === other.id ? other : { ...admin, email: 'second@aswan.edu.eg' },
    )
    user.count.mockResolvedValue(1)
    const res = await PATCH(req({ role: 'FACULTY_OFFICER', facultyId: 'fac-1' }), params(admin.id))
    expect(res.status).toBe(403)
  })

  it('rejects unknown keys and faculty officer without faculty', async () => {
    asActor(admin)
    expect((await PATCH(req({ email: 'new@x.test' }), params(officer.id))).status).toBe(400)
    expect((await PATCH(req({ role: 'FACULTY_OFFICER', facultyId: null }), params(officer.id))).status).toBe(422)
  })

  it('deactivates another account', async () => {
    asActor(admin)
    user.update.mockResolvedValue({ ...officer, isActive: false })
    const res = await PATCH(req({ isActive: false }), params(officer.id))
    expect(res.status).toBe(200)
    expect(user.update).toHaveBeenCalled()
  })
})
