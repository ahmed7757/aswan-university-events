import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import Icon from "@/features/ui/Icon";

export function EmptyState({
  icon,
  message,
  action,
}: {
  icon: LucideIcon;
  message: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-3 p-12 text-center text-text-secondary">
      <span className="inline-flex h-11 w-11 items-center justify-center rounded-lg bg-surface-subtle text-primary">
        <Icon icon={icon} size={24} />
      </span>
      <p>{message}</p>
      {action}
    </div>
  );
}

export function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="h-4 w-4 shrink-0 animate-spin rounded-full border-b-2 border-current"
    />
  );
}
