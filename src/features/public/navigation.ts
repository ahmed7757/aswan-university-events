export type PublicRole =
  "PLATFORM_ADMIN" | "SECTOR_OFFICER" | "FACULTY_OFFICER" | null;

export const publicNavigation = [
  { label: "الرئيسية", href: "/", key: "home" },
  { label: "الكليات", href: "/faculties", key: "faculties" },
  { label: "الفعاليات", href: "/events", key: "events" },
  {
    label: "إضافة فعالية",
    href: "/admin/events/create",
    key: "create",
    role: "FACULTY_OFFICER" as const,
  },
  { label: "إدارة المنصة", href: "/admin", key: "admin", staff: true },
  { label: "المساعد الذكي", href: "/assistant", key: "assistant" },
] as const;

export function isNavigationVisible(
  item: (typeof publicNavigation)[number],
  role: PublicRole,
) {
  if ("role" in item && item.role) return role === item.role;
  if ("staff" in item && item.staff) return role !== null;
  return true;
}

export function isNavigationActive(key: string, active: string) {
  return key === active;
}
