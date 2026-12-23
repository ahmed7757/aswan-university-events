"use client";

import { buttonClassName } from "@/features/ui/Button";
import { SessionProvider, signOut, useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import { ReactNode, useEffect, useRef, Suspense, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuthStore } from "@/store/auth/auth.store";
import { AdminShellSkeleton } from "@/features/loading/ui/skeletons";
import { ChevronDown, CircleUserRound, Menu, X } from 'lucide-react'
import Icon from '@/features/ui/Icon'
import { SkipLink } from "@/features/ui/SkipLink";
import { PageTransition } from "@/features/loading/ui/NavigationProgress";


function AdminLayoutContent({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/admin/login";
  const sessionResult = useSession();
  const session = sessionResult?.data;
  const status = sessionResult?.status ?? "unauthenticated";
  const router = useRouter();
  const setUser = useAuthStore((state) => state.setUser);
  const setLoading = useAuthStore((state) => state.setLoading);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);
  const accountButtonRef = useRef<HTMLButtonElement>(null);

  const roleLabels: Record<string, string> = {
    PLATFORM_ADMIN: "مدير المنصة",
    SECTOR_OFFICER: "مسؤول قطاع",
    FACULTY_OFFICER: "مسؤول كلية",
  };
  const roleLabel = roleLabels[session?.user?.role || ""] || "الحساب";

  const isNavActive = (href: string) =>
    href === "/admin"
      ? pathname === "/admin" || pathname === "/admin/dashboard"
      : pathname === href || pathname.startsWith(`${href}/`);
  const navLinkClass = (href: string, mobile = false) =>
    `${mobile ? "flex min-h-11 items-center px-4 py-3 rounded-lg" : "inline-flex min-h-11 items-center px-1"} text-sm font-medium transition-colors ${
      isNavActive(href)
        ? `font-bold text-primary${mobile ? " bg-surface-page" : ""}`
        : `text-text-secondary hover:text-on-surface${mobile ? " hover:bg-surface-page" : ""}`
    }`;
  const navLabel = (href: string, label: string, mobile = false) => (
    <span className={isNavActive(href) && !mobile ? "border-b-2 border-accent pb-0.5" : undefined}>{label}</span>
  );

  // P1-6: Escape closes drawer and account menu (focus returns to the
  // account button); a pointer press outside closes the account menu.
  useEffect(() => {
    if (!mobileMenuOpen && !accountMenuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setMobileMenuOpen(false);
      if (accountMenuOpen) {
        setAccountMenuOpen(false);
        accountButtonRef.current?.focus();
      }
    };
    const onPointer = (event: MouseEvent) => {
      if (accountMenuOpen && !accountMenuRef.current?.contains(event.target as Node)) {
        setAccountMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
    };
  }, [mobileMenuOpen, accountMenuOpen]);

  useEffect(() => {
    if (status === "loading") {
      setLoading(true);
      return;
    }

    setUser(
      session?.user?.id && session.user.email
        ? {
            id: session.user.id,
            email: session.user.email,
            name: session.user.name || session.user.email,
          }
        : null,
    );
  }, [session, status, setLoading, setUser]);

  useEffect(() => {
    if (isLoginPage) return;
    if (status === "loading") return;

    if (!session) {
      router.push("/admin/login");
    }
  }, [session, status, router, isLoginPage]);

  const handleSignOut = () => {
    void signOut({ callbackUrl: "/admin/login" });
  };

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (status === "loading") {
    const variant = pathname.includes("/preview")
      ? "preview"
      : pathname.endsWith("/create") || pathname.endsWith("/edit")
        ? "form"
        : pathname === "/admin" || pathname === "/admin/dashboard"
          ? "dashboard"
          : "table";
    return <AdminShellSkeleton variant={variant} />;
  }

  if (!session) {
    return (
      <div dir="rtl" className="flex min-h-screen items-center justify-center bg-surface-page page-gutter">
        <div className="rounded-2xl border border-border-default bg-surface-card p-8 text-center">
          <p className="text-on-surface">يجب تسجيل الدخول للوصول إلى لوحة التحكم.</p>
          <Link href="/admin/login" className={buttonClassName({ className: "mt-4" })}>تسجيل الدخول</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-page">
      <SkipLink />
      <header className="bg-surface-card border-b border-border-default sticky top-0 z-50">
        <div className="mx-auto w-full max-w-container-page page-gutter">
          <div className="flex h-20 items-center justify-between">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="flex items-center gap-2 text-primary font-bold text-lg"
                aria-label="جامعة أسوان | بوابة خدمة المجتمع"
              >
                <Image
                  src="/aswan%20header%20logo.png"
                  alt="شعار جامعة أسوان"
                  width={40}
                  height={40}
                  className="h-16 w-auto shrink-0 object-contain"
                />
                <span className="navbar-brand-title hidden sm:inline">
                  جامعة أسوان{" "}
                  <span className="navbar-brand-title__secondary">
                    | بوابة خدمة المجتمع
                  </span>
                </span>
              </Link>
            </div>

            <div className="hidden lg:flex items-center gap-3">
              <nav className="flex items-center gap-6" aria-label="إدارة المنصة">
                <Link
                  href="/admin"
                  aria-current={isNavActive("/admin") ? "page" : undefined}
                  className={navLinkClass("/admin")}
                >
                  {navLabel("/admin", "لوحة التحكم")}
                </Link>
                <Link
                  href="/admin/events"
                  aria-current={isNavActive("/admin/events") ? "page" : undefined}
                  className={navLinkClass("/admin/events")}
                >
                  {navLabel("/admin/events", "الفعاليات")}
                </Link>
                {session.user?.role === "SECTOR_OFFICER" && (
                  <Link
                    href="/admin/review"
                    aria-current={isNavActive("/admin/review") ? "page" : undefined}
                    className={navLinkClass("/admin/review")}
                  >
                    {navLabel("/admin/review", "المراجعة")}
                  </Link>
                )}
                {session.user?.role === "PLATFORM_ADMIN" && (
                  <Link
                    href="/admin/users"
                    aria-current={isNavActive("/admin/users") ? "page" : undefined}
                    className={navLinkClass("/admin/users")}
                  >
                    {navLabel("/admin/users", "إدارة المستخدمين")}
                  </Link>
                )}
              </nav>
              <Link
                href="/"
                rel="noopener noreferrer"
                className="hidden min-h-11 items-center px-1 text-sm font-medium text-text-secondary hover:text-primary sm:inline-flex"
              >
                الموقع العام
              </Link>
              <div className="relative ms-2" ref={accountMenuRef}>
                <button
                  ref={accountButtonRef}
                  type="button"
                  onClick={() => setAccountMenuOpen((open) => !open)}
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-border-default bg-surface-card px-3 py-2 text-sm font-medium text-on-surface"
                  aria-expanded={accountMenuOpen}
                  aria-haspopup="menu"
                  aria-controls="admin-account-menu"
                  aria-label={`الحساب: ${roleLabel}`}
                >
                  <Icon icon={CircleUserRound} size={20} />
                  <span className="hidden sm:inline">{roleLabel}</span>
                  <span className={accountMenuOpen ? "rotate-180 transition-transform" : "transition-transform"}>
                    <Icon icon={ChevronDown} size={16} />
                  </span>
                </button>
                {accountMenuOpen && (
                  <div
                    id="admin-account-menu"
                    role="menu"
                    aria-label="قائمة الحساب"
                    className="absolute end-0 mt-2 w-44 rounded-2xl border border-border-default bg-surface-card p-2 shadow-lg"
                    dir="rtl"
                  >
                    <p className="px-3 py-2 text-xs text-text-secondary">
                      {session.user?.name}
                      <span className="block">{roleLabel}</span>
                    </p>
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleSignOut}
                      className="min-h-11 w-full rounded-lg px-3 py-2 text-start text-sm text-error hover:bg-error-container/20"
                    >
                      تسجيل الخروج
                    </button>
                  </div>
                )}
              </div>
            </div>
            <button
              type="button"
              className="inline-flex min-h-11 min-w-11 items-center justify-center p-2 rounded-lg text-text-secondary hover:bg-surface-subtle lg:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label={mobileMenuOpen ? "إغلاق القائمة" : "فتح القائمة"}
              aria-expanded={mobileMenuOpen}
              aria-controls="admin-mobile-nav"
            >
              <Icon icon={mobileMenuOpen ? X : Menu} size={24} />
            </button>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-4 border-t border-border-subtle animate-slide-down">
            <nav id="admin-mobile-nav" aria-label="إدارة المنصة" className="flex flex-col space-y-1 px-4" dir="rtl">
              <Link
                href="/admin"
                aria-current={isNavActive("/admin") ? "page" : undefined}
                className={navLinkClass("/admin", true)}
                onClick={() => setMobileMenuOpen(false)}
              >
                {navLabel("/admin", "لوحة التحكم", true)}
              </Link>
              <Link
                href="/admin/events"
                aria-current={isNavActive("/admin/events") ? "page" : undefined}
                className={navLinkClass("/admin/events", true)}
                onClick={() => setMobileMenuOpen(false)}
              >
                {navLabel("/admin/events", "الفعاليات", true)}
              </Link>
              <Link
                href="/"
                className="flex min-h-11 items-center px-4 py-3 text-text-secondary hover:text-on-surface hover:bg-surface-page rounded-lg text-sm font-medium transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                الموقع العام
              </Link>
              {session.user?.role === "SECTOR_OFFICER" && (
                <Link
                  href="/admin/review"
                  aria-current={isNavActive("/admin/review") ? "page" : undefined}
                  className={navLinkClass("/admin/review", true)}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {navLabel("/admin/review", "المراجعة", true)}
                </Link>
              )}
              {session.user?.role === "PLATFORM_ADMIN" && (
                <Link
                  href="/admin/users"
                  aria-current={isNavActive("/admin/users") ? "page" : undefined}
                  className={navLinkClass("/admin/users", true)}
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {navLabel("/admin/users", "إدارة المستخدمين", true)}
                </Link>
              )}
              <div className="mt-2 border-t border-border-subtle px-4 pt-3">
                <p className="text-sm font-medium text-on-surface">{session.user?.name}</p>
                <p className="text-xs text-text-secondary">{roleLabel}</p>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="mt-1 flex min-h-11 w-full items-center rounded-lg px-2 text-start text-sm font-medium text-error hover:bg-error-container/20"
                >
                  تسجيل الخروج
                </button>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main id="main-content" tabIndex={-1} className="max-w-container-page mx-auto page-gutter py-section outline-none">
        <Suspense fallback={children}><PageTransition>{children}</PageTransition></Suspense>
      </main>
    </div>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <Suspense fallback={<AdminShellSkeleton />}>
        <AdminLayoutContent>{children}</AdminLayoutContent>
      </Suspense>
    </SessionProvider>
  );
}
