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
 * The P2-15 chevron select is now the shared Select primitive (P2-14);
 * kept as an alias so existing imports keep working.
 */
export { Select as SelectWithChevron } from "@/features/ui/Input";
