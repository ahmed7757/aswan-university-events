import type { NextAuthConfig, Session, User } from 'next-auth'
import type { JWT } from 'next-auth/jwt'
import { getAuthSecret } from '@/lib/env'

export const authEdgeConfig: NextAuthConfig = {
  trustHost: true,
  providers: [],
  session: {
    strategy: 'jwt',
  },
  secret: getAuthSecret(),
  pages: {
    signIn: '/admin/login',
    error: '/admin/login',
  },
  callbacks: {
    jwt({ token, user }: { token: JWT; user?: User }) {
      if (user) {
        token.id = user.id
        token.email = user.email
        token.name = user.name
        token.role = user.role
        token.facultyId = user.facultyId
      }
      return token
    },
    session({ session, token }: { session: Session; token: JWT }) {
      if (token && session.user) {
        session.user.id = token.id
        session.user.email = token.email ?? session.user.email
        session.user.name = token.name ?? session.user.name
        session.user.role = token.role
        session.user.facultyId = token.facultyId
      }
      return session
    },
  },
  debug: process.env.NODE_ENV === 'development',
}
