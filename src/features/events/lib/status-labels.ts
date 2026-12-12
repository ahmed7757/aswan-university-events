import type { EventStatus } from "@/features/events/types/event.types";

export function getEventStatusLabel(status: EventStatus) {
  switch (status) {
    case "DRAFT":
      return { label: "مسودة", className: "bg-surface-subtle text-on-surface-variant" };
    case "PENDING":
      return { label: "قيد المراجعة", className: "bg-state-warning/10 text-state-warning" };
    case "PUBLISHED":
      return { label: "منشورة", className: "bg-state-success/10 text-state-success" };
    case "REJECTED":
      return { label: "مرفوضة", className: "bg-error-container/40 text-error" };
  }
}
