import { forwardRef } from "react";
import type {
  InputHTMLAttributes,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";
import { ChevronDown } from "lucide-react";
import Icon from "@/features/ui/Icon";
import { cn } from "@/lib/utils";

/**
 * The one text control (P2-14): h-11, rounded-lg (controls), token border,
 * same focus/disabled treatment everywhere. `invalid` swaps the border to
 * the error token; aria-invalid/describedby stay with the caller (P1-5).
 */
const CONTROL =
  "w-full rounded-lg border border-border-default bg-surface-page text-body-md text-on-surface transition-colors duration-150 placeholder:text-text-secondary focus:border-primary disabled:cursor-not-allowed";

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }
>(function Input({ invalid, className, ...props }, ref) {
  return (
    <input
      ref={ref}
      className={cn(CONTROL, "h-11 ps-4 pe-4", invalid && "border-error", className)}
      {...props}
    />
  );
});

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }
>(function Textarea({ invalid, className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(
        CONTROL,
        "resize-none ps-4 pe-4 py-3",
        invalid && "border-error",
        className,
      )}
      {...props}
    />
  );
});

/**
 * Select with the drawn chevron from P2-15 built in: appearance-none +
 * pe-8, chevron at the inline-end, pointer-events-none, never focusable.
 */
export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }
>(function Select({ invalid, className, children, ...props }, ref) {
  return (
    <div className="relative">
      <select
        ref={ref}
        className={cn(
          CONTROL,
          "h-11 cursor-pointer appearance-none ps-3 pe-8",
          invalid && "border-error",
          className,
        )}
        {...props}
      >
        {children}
      </select>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-text-secondary"
      >
        <Icon icon={ChevronDown} size={16} />
      </span>
    </div>
  );
});
