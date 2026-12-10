import NextAuth from 'next-auth'
import { NextResponse } from 'next/server'
import { authEdgeConfig } from '@/features/auth/lib/auth.config'

const { auth } = NextAuth(authEdgeConfig)

export const proxy = auth((req) => {
  const { pathname } = req.nextUrl

  if (pathname === '/admin/login') {
    return NextResponse.next()
  }

  if (!req.auth) {
    if (pathname.startsWith('/api/admin')) {
      return NextResponse.json({ error: 'غير مصرح' }, { status: 401 })
    }
    return NextResponse.redirect(new URL('/admin/login', req.url))
  }

  return NextResponse.next()
})

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
}
