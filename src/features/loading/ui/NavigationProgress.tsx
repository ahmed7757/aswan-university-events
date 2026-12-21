"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Smooth navigation feedback for the whole app.
 *
 * - A teal progress bar fixed to the very top of the viewport (above the
 *   sticky navbars) starts as soon as the user clicks an internal link or
 *   submits a GET search/filter form, trickles forward while the next page
 *   loads, then completes and fades out.
 * - With route-level `loading.tsx` skeletons, Next.js changes the URL almost
 *   instantly, so finishing on URL change alone made the bar flash for a
 *   frame and disappear before it was ever seen. The bar therefore stays up
 *   for a minimum time AND until the destination's skeleton
 *   (`aria-busy="true"`) is gone, so it tracks the actual data loading.
 * - `PageTransition` replays a short fade/slide on every pathname change so
 *   the incoming page settles in instead of swapping abruptly.
 */

const MIN_VISIBLE_MS = 700;
const MAX_VISIBLE_MS = 10000;

export default function NavigationProgress() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);
  const [opacity, setOpacity] = useState(0);
  const timers = useRef<number[]>([]);
  const startHref = useRef<string | null>(null);
  const startedAt = useRef(0);
  const navigated = useRef(false);

  useEffect(() => {
    const clearTimers = () => {
      timers.current.forEach((timer) => {
        window.clearInterval(timer);
        window.clearTimeout(timer);
      });
      timers.current = [];
    };

    const finish = () => {
      clearTimers();
      startHref.current = null;
      navigated.current = false;
      // Fill the bar completely and hold it briefly before fading, so the
      // completion is actually visible.
      setProgress(1);
      setOpacity(1);
      timers.current.push(
        window.setTimeout(() => setOpacity(0), 220),
        window.setTimeout(() => setProgress(0), 500),
      );
    };

    const maybeFinish = () => {
      if (!navigated.current) return;
      const elapsed = Date.now() - startedAt.current;
      const skeletonStillShowing = document.querySelector('[aria-busy="true"]');
      if (elapsed >= MIN_VISIBLE_MS && !skeletonStillShowing) {
        finish();
      }
    };

    const start = () => {
      clearTimers();
      startHref.current = window.location.href;
      startedAt.current = Date.now();
      navigated.current = false;
      setOpacity(1);
      setProgress(0.3);

      // Trickle towards ~85% with easing; the last stretch only completes
      // once the destination has actually loaded (see maybeFinish).
      const trickle = window.setInterval(() => {
        setProgress((current) =>
          current >= 0.85 ? current : current + (0.85 - current) * 0.1,
        );
        maybeFinish();
      }, 160);

      // Watch for the URL change. This also catches query-only navigations
      // (search / filters) where the pathname stays the same.
      const watcher = window.setInterval(() => {
        if (startHref.current && window.location.href !== startHref.current) {
          navigated.current = true;
          maybeFinish();
        }
      }, 60);

      // Safety net: never leave the bar hanging if a navigation is cancelled
      // or a skeleton never clears.
      const safety = window.setTimeout(finish, MAX_VISIBLE_MS);

      timers.current.push(trickle, watcher, safety);
    };

    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const anchor = (event.target as HTMLElement | null)?.closest?.("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || anchor.hasAttribute("download")) return;
      if (anchor.target && anchor.target !== "_self") return;

      const url = new URL(anchor.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      // Same page (only the hash changes) is not a navigation.
      if (url.pathname === window.location.pathname && url.search === window.location.search) {
        return;
      }
      start();
    };

    const onSubmit = (event: SubmitEvent) => {
      const form = event.target as HTMLFormElement | null;
      if (!form || (form.method && form.method.toLowerCase() !== "get")) return;
      const action = new URL(form.action || window.location.href, window.location.href);
      if (action.origin !== window.location.origin) return;
      start();
    };

    const onPopState = () => start();

    document.addEventListener("click", onClick, true);
    document.addEventListener("submit", onSubmit, true);
    window.addEventListener("popstate", onPopState);
    return () => {
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("submit", onSubmit, true);
      window.removeEventListener("popstate", onPopState);
      clearTimers();
    };
  }, []);

  // A pathname change counts as the navigation landing, in case it beats
  // the href watcher. Completion still waits for the skeleton / minimum
  // display time via the trickle interval above.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (startHref.current) {
      navigated.current = true;
    }
  }, [pathname]);

  if (progress === 0 && opacity === 0) return null;

  return (
    <div
      role="progressbar"
      aria-label="جارٍ تحميل الصفحة"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      className="pointer-events-none fixed inset-x-0 top-0 z-[9999] h-1"
    >
      <div
        className="navigation-progress h-full bg-primary-container shadow-[0_1px_10px_rgba(8,127,130,0.8)]"
        style={{
          transform: `scaleX(${progress})`,
          transformOrigin: "right center",
          opacity,
        }}
      />
    </div>
  );
}

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  return (
    <div key={pathname} className="animate-page-enter flex min-h-0 flex-1 flex-col">
      {children}
    </div>
  );
}
