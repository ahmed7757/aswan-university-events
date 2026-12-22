
jest.mock('next/server', () => {
  const actual = jest.requireActual('next/server')
  return { ...actual, connection: jest.fn(async () => {}) }
})

jest.mock('@/features/auth/lib/auth', () => ({ auth: jest.fn() }))
jest.mock('@/lib/prisma', () => ({
  prisma: { user: { findUnique: jest.fn() } },
}))
jest.mock('next/navigation', () => ({ usePathname: jest.fn() }))

import { createElement, type ReactElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { usePathname } from 'next/navigation'
import { auth } from '@/features/auth/lib/auth'
import { prisma } from '@/lib/prisma'
import PublicLayout from '@/../app/(public)/layout'

const mockedAuth = auth as jest.Mock
const mockedUser = prisma.user.findUnique as jest.Mock
const mockedPathname = usePathname as jest.Mock

const accounts = {
  faculty: { id: 'faculty-officer-a', email: 'a@example.test', name: 'Faculty A', role: 'FACULTY_OFFICER', facultyId: 'faculty-a', isActive: true },
  platform: { id: 'platform-admin', email: 'platform@example.test', name: 'Platform', role: 'PLATFORM_ADMIN', facultyId: null, isActive: true },
  inactive: { id: 'inactive-user', email: 'inactive@example.test', name: 'Inactive', role: 'PLATFORM_ADMIN', facultyId: null, isActive: false },
}

async function renderLayout(pathname: string) {
  mockedPathname.mockReturnValue(pathname)
  const element = (await PublicLayout({ children: createElement('main', null, 'page-body') })) as unknown as {
    props: { children: { type: (props: unknown) => Promise<ReactElement>; props: unknown } }
  }
  // The role chrome is an async server component inside Suspense (Cache
  // Components); stock ReactDOMServer cannot render nested async
  // components, so resolve it directly and render its output.
  const roleChrome = element.props.children
  const resolved = await roleChrome.type(roleChrome.props)
  return renderToStaticMarkup(resolved)
}

beforeEach(() => {
  jest.clearAllMocks()
})

describe('public route-group layout chrome', () => {
  it('renders anonymous navigation with the events item current and no staff links', async () => {
    mockedAuth.mockResolvedValue(null)
    const markup = await renderLayout('/events')

    expect(markup).toContain('page-body')
    expect(markup).toMatch(/href="\/events"[^>]*aria-current="page"|aria-current="page"[^>]*href="\/events"/)
    expect(markup).not.toContain('href="/admin"')
    expect(markup).not.toContain('href="/admin/events/create"')
    expect(mockedUser).not.toHaveBeenCalled()
  })

  it('renders faculty-officer navigation with create and admin links on faculties', async () => {
    mockedAuth.mockResolvedValue({ user: { id: accounts.faculty.id } })
    mockedUser.mockResolvedValue(accounts.faculty)
    const markup = await renderLayout('/faculties')

    expect(markup).toContain('href="/admin/events/create"')
    expect(markup).toContain('href="/admin"')
    expect(markup).toMatch(/href="\/faculties"[^>]*aria-current="page"|aria-current="page"[^>]*href="\/faculties"/)
  })

  it('renders platform-admin navigation without the faculty create link on home', async () => {
    mockedAuth.mockResolvedValue({ user: { id: accounts.platform.id } })
    mockedUser.mockResolvedValue(accounts.platform)
    const markup = await renderLayout('/')

    expect(markup).toContain('href="/admin"')
    expect(markup).not.toContain('href="/admin/events/create"')
    expect(markup).toMatch(/href="\/"[^>]*aria-current="page"|aria-current="page"[^>]*href="\/"/)
  })

  it('renders the assistant page inside the group with staff links for signed-in staff', async () => {
    mockedAuth.mockResolvedValue({ user: { id: accounts.faculty.id } })
    mockedUser.mockResolvedValue(accounts.faculty)
    const markup = await renderLayout('/assistant')

    expect(markup).toContain('href="/admin/events/create"')
    expect(markup).toContain('href="/admin"')
    expect(markup).toMatch(/href="\/assistant"[^>]*aria-current="page"|aria-current="page"[^>]*href="\/assistant"/)
    // The floating assistant button stays hidden on the assistant page itself.
    expect(markup).not.toContain('aria-label="افتح المساعد الذكي"')
  })

  it('renders the assistant page anonymously without staff links', async () => {
    mockedAuth.mockResolvedValue(null)
    const markup = await renderLayout('/assistant')

    expect(markup).not.toContain('href="/admin"')
    expect(markup).not.toContain('href="/admin/events/create"')
    expect(markup).toMatch(/href="\/assistant"[^>]*aria-current="page"|aria-current="page"[^>]*href="\/assistant"/)
  })

  it('treats an inactive signed-in user as anonymous', async () => {
    mockedAuth.mockResolvedValue({ user: { id: accounts.inactive.id } })
    mockedUser.mockResolvedValue(accounts.inactive)
    const markup = await renderLayout('/events/some-event')

    expect(markup).not.toContain('href="/admin"')
    expect(markup).toMatch(/href="\/events"[^>]*aria-current="page"|aria-current="page"[^>]*href="\/events"/)
  })
})
