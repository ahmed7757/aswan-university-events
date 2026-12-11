import { getActor } from '@/server/auth/actor'
import PublicChrome from './PublicChrome'

export default async function PublicShell({ children, active }: { children: React.ReactNode; active: string }) {
  const actor = await getActor()
  return <PublicChrome active={active} role={actor?.role || null}>{children}</PublicChrome>
}
