import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/**
 * The one card surface (P2-14). Radius rule: controls rounded-lg, cards
 * rounded-xl, large panels rounded-2xl (`panel`).
 */
export function Card({
  panel = false,
  className,
  ...props
}: HTMLAttributes<HTMLDivElement> & { panel?: boolean }) {
  return (
    <div
      className={cn(
        "border border-border-default bg-surface-card",
        panel ? "rounded-2xl" : "rounded-xl",
        className,
      )}
      {...props}
    />
  );
}

export const cardClassName = (panel = false, className?: string) =>
  cn(
    "border border-border-default bg-surface-card",
    panel ? "rounded-2xl" : "rounded-xl",
    className,
  );
