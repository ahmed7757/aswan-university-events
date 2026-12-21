"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Smooth navigation feedback for the whole app.
 *
 * - A thin progress bar at the top of the viewport starts as soon as the user
 *   clicks an internal link (or submits a GET search/filter form), trickles
 *   forward while the next page loads, then completes and fades out when the
 *   URL actually changes. This covers client-side transitions where Next.js
 *   keeps the current page on screen until the new one is ready.
 * - `PageTransition` replays a short fade/slide on every pathname change so
 *   the incoming page settles in instead of swapping abruptly.
 *
 * Route-level `loading.tsx` skeletons handle the content area itself; this
 * bar is the immediate "your click registered" signal on top of that.
 */
export default function NavigationProgress() {
  const pathname = usePathname();
  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const timers = useRef<number[]>([]);
  const startHref = useRef<string | null>(null);

  useEffect(() => {
    const clearTimers = () => {
      timers.current.forEach((timer) => window.clearInterval(timer));
      timers.current = [];
    };

    const finish = () => {
      clearTimers();
      startHref.current = null;
      setProgress(1);
      const fade = window.setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 250);
      timers.current.push(fade);
    };

    const start = () => {
      clearTimers();
      startHref.current = window.location.href;
      setVisible(true);
      setProgress(0.12);

      // Trickle towards ~85% with easing; the last stretch only completes
      // when the navigation actually lands (see the href watcher below).
      const trickle = window.setInterval(() => {
        setProgress((current) =>
          current >= 0.85 ? current : current + (0.85 - current) * 0.12,
        );
      }, 180);

      // Watch for the URL change. This also catches query-only navigations
      // (search / filters) where the pathname stays the same.
      const watcher = window.setInterval(() => {
        if (startHref.current && window.location.href !== startHref.current) {
          finish();
        }
      }, 80);

      // Safety net: never leave the bar hanging if a navigation is cancelled.
      const safety = window.setTimeout(finish, 8000);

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

  // A pathname change also completes the bar, in case the href watcher was
  // beaten to it by a fast transition.
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (startHref.current) {
      timers.current.forEach((timer) => window.clearInterval(timer));
      timers.current = [];
      startHref.current = null;
      setProgress(1);
      const fade = window.setTimeout(() => {
        setVisible(false);
        setProgress(0);
      }, 250);
      timers.current.push(fade);
    }
  }, [pathname]);

  if (!visible) return null;

  return (
    <div
      role="progressbar"
      aria-label="جارٍ تحميل الصفحة"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(progress * 100)}
      className="pointer-events-none fixed inset-x-0 top-0 z-[100] h-[3px]"
    >
      <div
        className="navigation-progress h-full bg-primary-container shadow-[0_0_8px_rgba(8,127,130,0.55)]"
        style={{
          transform: `scaleX(${progress})`,
          opacity: progress >= 1 ? 0 : 1,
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
