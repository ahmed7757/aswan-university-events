import type { ReactNode } from "react";
import { CircleAlert, type LucideIcon } from "lucide-react";
import Icon from "@/features/ui/Icon";
import { cn } from "@/lib/utils";

/**
 * The one empty/error state (P2-17), public and admin alike: icon (no
 * filled tile), optional title, message, and an action that is at least
 * 44px. Same padding everywhere it stands alone.
 */
export function EmptyState({
  icon,
  title,
  message,
  action,
  className,
}: {
  icon: LucideIcon;
  title?: string;
  message: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center gap-3 p-12 text-center text-text-secondary",
        className,
      )}
    >
      <span className="inline-flex h-11 w-11 items-center justify-center text-primary">
        <Icon icon={icon} size={24} />
      </span>
      {title && <h2 className="font-bold text-on-surface">{title}</h2>}
      <p>{message}</p>
      {action}
    </div>
  );
}

/** Load-failure state: role=alert, error icon, retry/home action ≥44px. */
export function ErrorState({
  message,
  action,
  className,
}: {
  message: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center gap-3 p-12 text-center text-error",
        className,
      )}
    >
      <span className="inline-flex h-11 w-11 items-center justify-center">
        <Icon icon={CircleAlert} size={24} />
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
