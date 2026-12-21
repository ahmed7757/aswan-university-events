"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  isNavigationActive,
  isNavigationVisible,
  publicActiveKey,
  publicNavigation,
  type PublicRole,
} from "@/features/public/navigation";

export default function PublicChrome({
  children,
  active: activeProp,
  role,
}: {
  children: React.ReactNode;
  /**
   * Explicit active key, as error/not-found/assistant still pass. The
   * public route-group layout omits it and the key is derived from the
   * current pathname instead, with identical results per page.
   */
  active?: string;
  role: PublicRole;
}) {
  const pathname = usePathname();
  const active = activeProp ?? publicActiveKey(pathname);
  const [open, setOpen] = useState(false);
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
    const className = `${isNavigationActive(item.key, active) ? "font-bold text-primary border-primary" : "text-text-secondary"} ${disabled ? "cursor-not-allowed opacity-55" : "hover:text-primary"} ${mobile ? "block px-4 py-3" : "pb-1.5"} text-sm transition-colors`;
    if (disabled || !item.href)
      return (
        <span key={item.key} aria-disabled="true" className={className}>
          {item.label}
          {mobile && <span className="mr-2 text-xs">(قريبًا)</span>}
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
        {item.label}
      </Link>
    );
  };
  return (
    <div dir="rtl" className="flex min-h-screen flex-col bg-surface-page">
      <header className="sticky top-0 z-50 border-b border-border-default drop-shadow-md bg-surface-card shadow-xs">
        <div className="mx-auto flex h-20 w-full max-w-[1320px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex min-w-0 items-center gap-2 sm:gap-3.5">
            <Image
              src="/aswan%20header%20logo.png"
              alt="شعار جامعة أسوان الرسمي"
              width={56}
              height={56}
              className="h-16 w-auto drop-shadow-md shrink-0 object-contain"
            />
            <span className="navbar-brand-title">
              جامعة أسوان{" "}
              <span className="navbar-brand-title__secondary">
                | بوابة خدمة المجتمع
              </span>
            </span>
          </Link>
          <button
            type="button"
            className="rounded-lg p-2 text-text-secondary md:hidden"
            aria-label="فتح القائمة"
            aria-expanded={open}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="material-symbols-outlined">
              {open ? "close" : "menu"}
            </span>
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
            className="border-t border-border-default bg-surface-card p-2 md:hidden"
            aria-label="التنقل العام"
          >
            {items.map((item) => renderItem(item, true))}
          </nav>
        )}
      </header>
      <div className="min-w-0 flex-1">{children}</div>
      <footer className="mt-auto bg-brand-deep-teal py-6 text-on-primary">
        <div className="mx-auto flex w-full max-w-[1320px] flex-wrap items-center justify-between gap-5 px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            aria-label="جامعة أسوان"
            className="flex min-w-0 items-center gap-3"
          >
            <Image
              src="/footer-logo.png"
              alt=""
              width={132}
              height={45}
              className="h-16 w-auto max-w-[42vw] drop-shadow-md sm:max-w-none"
            />
          </Link>
          <nav
            className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-on-primary/85"
            aria-label="روابط التذييل"
          >
            <Link
              href="/events"
              className="hover:text-on-primary focus:outline-none focus:ring-2 focus:ring-white/70"
            >
              الفعاليات
            </Link>
            <Link
              href="/faculties"
              className="hover:text-on-primary focus:outline-none focus:ring-2 focus:ring-white/70"
            >
              الكليات
            </Link>
            <Link
              href="/admin/login"
              className="hover:text-on-primary focus:outline-none focus:ring-2 focus:ring-white/70"
            >
              دخول الموظفين
            </Link>
          </nav>
        </div>
      </footer>
      {active !== "assistant" && (
        <Link
          href="/assistant"
          aria-label="افتح المساعد الذكي"
          className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-4 z-40 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-primary-container px-4 text-sm font-semibold text-on-primary shadow-lg transition hover:bg-brand-primary-hover focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
        >
          المساعد
        </Link>
      )}
    </div>
  );
}
