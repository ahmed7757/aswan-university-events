import PublicChrome from "@/features/public/ui/PublicChrome";
import { getActor } from "@/server/auth/actor";

/**
 * Shared chrome for the public pages (home, events, event detail,
 * faculties, assistant). The route group keeps URLs unchanged.
 *
 * The actor is loaded once per request here instead of in every page;
 * nothing is cached across requests, and anonymous visitors get
 * `role={null}` exactly as before. The assistant page renders with the
 * session role like the other public pages, so staff links appear for a
 * signed-in staff member. Root error/not-found keep their own chrome so
 * their presentation is unchanged.
 */
export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const actor = await getActor();

  return <PublicChrome role={actor?.role || null}>{children}</PublicChrome>;
}
