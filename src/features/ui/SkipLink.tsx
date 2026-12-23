/**
 * Skip-to-content link (P2-9): first focusable element in each shell,
 * visually hidden until focused, on existing tokens.
 */
export function SkipLink({ href = "#main-content" }: { href?: string }) {
  return (
    <a
      href={href}
      className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-[60] focus:inline-flex focus:min-h-11 focus:items-center focus:rounded-lg focus:bg-primary-container focus:px-4 focus:py-2 focus:font-semibold focus:text-on-primary"
    >
      تخطَّ إلى المحتوى الرئيسي
    </a>
  );
}
