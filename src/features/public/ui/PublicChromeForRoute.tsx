"use client";

import { usePathname } from "next/navigation";
import PublicChrome from "@/features/public/ui/PublicChrome";
import {
  publicActiveKey,
  type PublicRole,
} from "@/features/public/navigation";

/**
 * Route-aware chrome: derives the active navigation key from the current
 * pathname. Kept separate from PublicChrome so the Suspense fallback in
 * the public layout can render hook-free chrome while the actor loads.
 */
export default function PublicChromeForRoute({
  children,
  role,
}: {
  children: React.ReactNode;
  role: PublicRole;
}) {
  const pathname = usePathname();

  return (
    <PublicChrome role={role} active={publicActiveKey(pathname)}>
      {children}
    </PublicChrome>
  );
}
