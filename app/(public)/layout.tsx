import { Suspense } from "react";
import PublicChrome from "@/features/public/ui/PublicChrome";
import PublicChromeForRoute from "@/features/public/ui/PublicChromeForRoute";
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
 *
 * Cache Components (Phase 6A): the actor read touches cookies, so the
 * role-dependent chrome streams inside Suspense and never enters a
 * cached scope. The fallback is the anonymous chrome around the same children, so content and the assistant pill never blank while the actor streams (P2-11).
 */
async function RoleChrome({ children }: { children: React.ReactNode }) {
  const actor = await getActor();

  return (
    <PublicChromeForRoute role={actor?.role || null}>
      {children}
    </PublicChromeForRoute>
  );
}

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<PublicChrome role={null}>{children}</PublicChrome>}>
      <RoleChrome>{children}</RoleChrome>
    </Suspense>
  );
}
