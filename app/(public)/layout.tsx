import PublicChrome from "@/features/public/ui/PublicChrome";
import { getActor } from "@/server/auth/actor";

/**
 * Shared chrome for the public pages that load the actor (home, events,
 * event detail, faculties). The route group keeps URLs unchanged.
 *
 * The actor is loaded once per request here instead of in every page;
 * nothing is cached across requests, and anonymous visitors get
 * `role={null}` exactly as before. The assistant page stays outside this
 * group because it deliberately renders with `role={null}` and no actor
 * load, and root error/not-found keep their own chrome so their
 * presentation is unchanged.
 */
export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const actor = await getActor();

  return <PublicChrome role={actor?.role || null}>{children}</PublicChrome>;
}
