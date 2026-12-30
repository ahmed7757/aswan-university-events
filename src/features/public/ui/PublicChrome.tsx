"use client";

import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import {
  isNavigationActive,
  isNavigationVisible,
  publicNavigation,
  type PublicRole,
} from "@/features/public/navigation";
import { Menu, X } from 'lucide-react'
import Icon from '@/features/ui/Icon'
import { SkipLink } from "@/features/ui/SkipLink";
import { PageTransition } from "@/features/loading/ui/NavigationProgress";

export default function PublicChrome({
  children,
  active: activeProp,
  role,
}: {
  children?: React.ReactNode;
  /**
   * Explicit active key, as error/not-found still pass. The
   * public route-group layout omits it and the key is derived from the
   * current pathname instead, with identical results per page.
   */
  active?: string;
  role: PublicRole;
}) {
  const active = activeProp ?? "";
  const [open, setOpen] = useState(false);
  const [pillHidden, setPillHidden] = useState(false);
  useEffect(() => {
    // Bug 7: the sticky pill covered card content mid-scroll. Fade it out
    // while the page is moving and bring it back shortly after scrolling
    // stops; it stays inside the content column, so footer links are
    // never covered either way (M1 clearance is unchanged).
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onScroll = () => {
      if (document.activeElement?.getAttribute("href") === "/assistant") return;
      setPillHidden(true);
      clearTimeout(timer);
      timer = setTimeout(() => setPillHidden(false), 700);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      clearTimeout(timer);
    };
  }, []);
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, []);
  const items = publicNavigation.filter((item) =>
    isNavigationVisible(item, role),
  );
  const renderItem = (
    item: (typeof publicNavigation)[number],
    mobile = false,
  ) => {
    const disabled = "disabled" in item && item.disabled;
    const className = `${isNavigationActive(item.key, active) ? `font-bold text-primary${mobile ? " bg-surface-page" : ""}` : `text-text-secondary${mobile ? " hover:bg-surface-page" : ""}`} ${disabled ? "cursor-not-allowed" : "hover:text-on-surface"} ${mobile ? "flex min-h-11 items-center rounded-lg px-4 py-3" : "inline-flex min-h-11 items-center px-1"} text-sm font-medium transition-colors`;
    if (disabled || !item.href)
      return (
        <span key={item.key} aria-disabled="true" className={className}>
          <span className={isNavigationActive(item.key, active) && !mobile ? "border-b-2 border-accent pb-0.5" : undefined}>{item.label}</span>
          {mobile && <span className="ms-2 text-xs">(قريبًا)</span>}
        </span>
      );
    return (
      <Link
        key={item.key}
        href={item.href}
        aria-current={isNavigationActive(item.key, active) ? "page" : undefined}
        className={className}
        onClick={() => setOpen(false)}
      >
        <span className={isNavigationActive(item.key, active) && !mobile ? "border-b-2 border-accent pb-0.5" : undefined}>{item.label}</span>
      </Link>
    );
  };
  return (
    <div dir="rtl" className="flex min-h-screen flex-col bg-surface-page">
      <SkipLink />
      <header className="sticky top-0 z-50 border-b border-border-default bg-surface-card">
        <div className="mx-auto flex h-20 w-full max-w-container-page items-center justify-between page-gutter">
          <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-3.5">
            <Image
              src="/aswan%20header%20logo.png"
              alt=""
              width={1536}
              height={1024}
              sizes="108px"
              className="h-16 w-auto shrink-0 object-contain sm:h-[4.5rem]"
            />
            <span className="navbar-brand-title min-w-0">
              جامعة أسوان
            </span>
          </Link>
          <button
            type="button"
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg p-2 text-text-secondary md:hidden"
            aria-label={open ? "إغلاق القائمة" : "فتح القائمة"}
            aria-expanded={open}
            aria-controls="public-mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            <Icon icon={open ? X : Menu} size={16} />
          </button>
          <nav
            className="hidden items-center gap-6 md:flex"
            aria-label="التنقل العام"
          >
            {items.map((item) => renderItem(item))}
          </nav>
        </div>
        {open && (
          <nav
            id="public-mobile-nav"
            className="border-t border-border-default bg-surface-card p-2 md:hidden"
            aria-label="التنقل العام"
          >
            {items.map((item) => renderItem(item, true))}
          </nav>
        )}
      </header>
      <div id="main-content" tabIndex={-1} className="flex min-h-0 min-w-0 flex-1 flex-col outline-none">
        <Suspense fallback={children}><PageTransition>{children}</PageTransition></Suspense>
        {active !== "assistant" && (
          <div className="pointer-events-none sticky bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 mb-4 flex w-full justify-end px-4">
            <Link
              href="/assistant"
              aria-label="افتح المساعد الذكي"
              onFocus={() => setPillHidden(false)}
              className={`inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-primary-container px-4 text-sm font-semibold text-on-primary shadow-lg transition-[opacity,transform,background-color] duration-200 hover:bg-brand-primary-hover ${pillHidden ? "pointer-events-none translate-y-2 opacity-0" : "pointer-events-auto opacity-100"}`}
            >
              المساعد
            </Link>
          </div>
        )}
      </div>
      <footer data-surface="dark" className="mt-auto bg-brand-deep-teal py-section-half text-on-primary">
        <div className="mx-auto flex w-full max-w-container-page flex-col items-center justify-between gap-4 page-gutter sm:flex-row sm:gap-5">
          <Link
            href="/"
            aria-label="ملتقى وأثر - جامعة أسوان"
            className="flex h-16 w-36 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-surface-page sm:h-20 sm:w-44"
          >
            <Image
              src="/footer-logo.png"
              alt=""
              width={1536}
              height={1024}
              sizes="(min-width: 640px) 176px, 144px"
              className="h-full w-full shrink-0 scale-125 object-cover object-center"
            />
          </Link>
          <nav
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-sm text-on-primary/85"
            aria-label="روابط التذييل"
          >
            <Link
              href="/events"
              className="inline-flex min-h-11 items-center px-2 hover:text-on-primary"
            >
              الفعاليات
            </Link>
            <Link
              href="/faculties"
              className="inline-flex min-h-11 items-center px-2 hover:text-on-primary"
            >
              الكليات
            </Link>
            <Link
              href="/admin/login"
              className="inline-flex min-h-11 items-center px-2 hover:text-on-primary"
            >
              دخول الموظفين
            </Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
