export type PublicRole =
  "PLATFORM_ADMIN" | "FACULTY_OFFICER" | null;

export const publicNavigation = [
  { label: "الرئيسية", href: "/", key: "home" },
  { label: "الكليات", href: "/faculties", key: "faculties" },
  { label: "الفعاليات", href: "/events", key: "events" },
  {
    label: "إضافة فعالية",
    href: "/admin/events/create",
    key: "create",
    roles: ["PLATFORM_ADMIN", "FACULTY_OFFICER"] as const,
  },
  { label: "إدارة المنصة", href: "/admin", key: "admin", staff: true },
  { label: "المساعد الذكي", href: "/assistant", key: "assistant" },
] as const;

export function isNavigationVisible(
  item: (typeof publicNavigation)[number],
  role: PublicRole,
) {
  if ("roles" in item && item.roles) return role !== null && (item.roles as readonly string[]).includes(role);
  if ("staff" in item && item.staff) return role !== null;
  return true;
}

export function isNavigationActive(key: string, active: string) {
  return key === active;
}

/**
 * Active navigation key for a public pathname, matching the explicit
 * `active` values the public pages used before the route-group layout:
 * home for `/`, events for the listing and event detail, faculties for
 * the directory. Unknown paths fall back to home, as error/not-found do.
 */
export function publicActiveKey(pathname: string | null): string {
  if (pathname === "/events" || pathname?.startsWith("/events/")) return "events";
  if (pathname === "/faculties" || pathname?.startsWith("/faculties/")) return "faculties";
  if (pathname === "/assistant" || pathname?.startsWith("/assistant/")) return "assistant";
  return "home";
}
