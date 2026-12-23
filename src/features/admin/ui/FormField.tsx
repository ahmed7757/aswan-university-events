import type { ReactNode, SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import Icon from "@/features/ui/Icon";

/** Accessible required marker: visual star plus sr-only text (P1-5). */
export function RequiredMark() {
  return (
    <>
      {" "}
      <span aria-hidden="true" className="text-error">
        *
      </span>
      <span className="sr-only">(مطلوب)</span>
    </>
  );
}

/** Field error bound to its control via id + aria-describedby (P1-5). */
export function FieldError({
  id,
  message,
}: {
  id: string;
  message?: string;
}) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="mt-1 text-sm text-error">
      {message}
    </p>
  );
}

/**
 * Admin select with a drawn chevron (P2-15). The select keeps
 * appearance-none + pe-8; the chevron sits at the inline-end (left in RTL),
 * is pointer-events-none, and never takes focus.
 */
export function SelectWithChevron({
  children,
  ...props
}: SelectHTMLAttributes<HTMLSelectElement> & { children: ReactNode }) {
  return (
    <div className="relative">
      <select {...props}>{children}</select>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-text-secondary"
      >
        <Icon icon={ChevronDown} size={16} />
      </span>
    </div>
  );
}
