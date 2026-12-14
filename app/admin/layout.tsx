"use client";

import { SessionProvider, signOut, useSession } from "next-auth/react";
import { useRouter, usePathname } from "next/navigation";
import { ReactNode, useEffect, Suspense, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useAuthStore } from "@/store/auth/auth.store";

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
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!session) {
    return null;
  }

  return (
    <div className="min-h-screen bg-surface-page">
      <header className="bg-white shadow-sm drop-shadow-md border-b border-border-default sticky top-0 z-50">
        <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="flex h-20 items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="lg:hidden p-2 rounded-lg text-text-secondary hover:bg-surface-subtle"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="فتح القائمة"
                aria-expanded={mobileMenuOpen}
              >
                <span className="material-symbols-outlined text-[24px]">
                  {mobileMenuOpen ? "close" : "menu"}
                </span>
              </button>
              <Link
                href="/"
                className="flex items-center gap-2 text-primary font-bold text-lg"
                aria-label="جامعة أسوان - الموقع العام"
              >
                <Image
                  src="/aswan%20header%20logo.png"
                  alt="شعار جامعة أسوان"
                  width={40}
                  height={40}
                  className="h-16 w-auto drop-shadow-md object-contain"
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
                  className="text-text-secondary hover:text-on-surface pb-1.5 text-sm font-medium"
                >
                  لوحة التحكم
                </Link>
                <Link
                  href="/admin/events"
                  className="text-text-secondary hover:text-on-surface pb-1.5 text-sm font-medium"
                >
                  الأحداث
                </Link>
                {session.user?.role === "SECTOR_OFFICER" && (
                  <Link
                    href="/admin/review"
                    className="text-text-secondary hover:text-on-surface pb-1.5 text-sm font-medium"
                  >
                    المراجعة
                  </Link>
                )}
                {session.user?.role === "PLATFORM_ADMIN" && (
                  <Link
                    href="/admin/users"
                    className="text-text-secondary hover:text-on-surface pb-1.5 text-sm font-medium"
                  >
                    إدارة المستخدمين
                  </Link>
                )}
              </nav>
              <Link
                href="/"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex pb-1.5 text-sm font-medium text-text-secondary hover:text-primary"
              >
                الموقع العام
              </Link>
              <div className="relative mr-2">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((open) => !open)}
                  className="inline-flex items-center gap-2 rounded-lg border border-border-default bg-surface-card px-3 py-2 text-sm font-medium text-on-surface"
                  aria-expanded={accountMenuOpen}
                >
                  <span className="material-symbols-outlined text-[20px]">
                    account_circle
                  </span>
                  <span className="hidden sm:inline">
                    {{
                      PLATFORM_ADMIN: "مدير المنصة",
                      SECTOR_OFFICER: "مسؤول قطاع",
                      FACULTY_OFFICER: "مسؤول كلية",
                    }[session.user?.role || ""] || "الحساب"}
                  </span>
                  <span className="material-symbols-outlined text-[16px]">
                    expand_more
                  </span>
                </button>
                {accountMenuOpen && (
                  <div
                    className="absolute left-0 mt-2 w-44 rounded-lg border border-border-default bg-white p-2 shadow-lg"
                    dir="rtl"
                  >
                    <p className="px-3 py-2 text-xs text-text-secondary">
                      {session.user?.name}
                    </p>
                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="w-full rounded-md px-3 py-2 text-right text-sm text-error hover:bg-error-container/20"
                    >
                      تسجيل الخروج
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-4 border-t border-border-subtle animate-slide-down">
            <nav className="flex flex-col space-y-1" dir="rtl">
              <Link
                href="/admin"
                className="flex items-center gap-2 px-4 py-3 text-text-secondary hover:text-on-surface hover:bg-surface-page rounded-lg text-sm font-medium transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="material-symbols-outlined text-[20px] leading-none">
                  dashboard
                </span>
                لوحة التحكم
              </Link>
              <Link
                href="/admin/events"
                className="flex items-center gap-2 px-4 py-3 text-text-secondary hover:text-on-surface hover:bg-surface-page rounded-lg text-sm font-medium transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="material-symbols-outlined text-[20px] leading-none">
                  event
                </span>
                الأحداث
              </Link>
              <Link
                href="/"
                className="flex items-center gap-2 px-4 py-3 text-text-secondary hover:text-on-surface hover:bg-surface-page rounded-lg text-sm font-medium transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="material-symbols-outlined text-[20px] leading-none">
                  language
                </span>
                الموقع العام
              </Link>
              {session.user?.role === "SECTOR_OFFICER" && (
                <Link
                  href="/admin/review"
                  className="flex items-center gap-2 px-4 py-3 text-text-secondary hover:text-on-surface hover:bg-surface-page rounded-lg text-sm font-medium transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span className="material-symbols-outlined text-[20px] leading-none">
                    fact_check
                  </span>
                  المراجعة
                </Link>
              )}
              {session.user?.role === "PLATFORM_ADMIN" && (
                <Link
                  href="/admin/users"
                  className="flex items-center gap-2 px-4 py-3 text-text-secondary hover:text-on-surface hover:bg-surface-page rounded-lg text-sm font-medium transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span className="material-symbols-outlined text-[20px] leading-none">
                    manage_accounts
                  </span>
                  إدارة المستخدمين
                </Link>
              )}
            </nav>
          </div>
        )}
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <SessionProvider>
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          </div>
        }
      >
        <AdminLayoutContent>{children}</AdminLayoutContent>
      </Suspense>
    </SessionProvider>
  );
}
