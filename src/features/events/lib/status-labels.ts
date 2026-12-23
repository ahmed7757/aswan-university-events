import type { EventStatus } from "@/features/events/types/event.types";

export function getEventStatusLabel(status: EventStatus) {
  switch (status) {
    case "DRAFT":
      return { label: "مسودة", className: "status-badge--draft" };
    case "PENDING":
      return { label: "قيد المراجعة", className: "status-badge--pending" };
    case "PUBLISHED":
      return { label: "منشورة", className: "status-badge--approved" };
    case "REJECTED":
      return { label: "مرفوضة", className: "status-badge--rejected" };
  }
}
