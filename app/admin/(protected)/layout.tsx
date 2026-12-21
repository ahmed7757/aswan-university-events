import { redirect } from 'next/navigation'
import { getActor } from '@/server/auth/actor'

export const instant = false

export default async function ProtectedAdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const actor = await getActor()

  if (!actor) {
    redirect('/admin/login')
  }

  return <>{children}</>
}
