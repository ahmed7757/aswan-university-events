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
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <button
                type="button"
                className="lg:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                aria-label="فتح القائمة"
                aria-expanded={mobileMenuOpen}
              >
                <span className="material-symbols-outlined text-[24px]">
                  {mobileMenuOpen ? "close" : "menu"}
                </span>
              </button>
              <Link href="/" className="flex items-center gap-2 text-primary font-bold text-lg" aria-label="جامعة أسوان - الموقع العام">
                <Image src="/header-logo.png" alt="شعار جامعة أسوان" width={40} height={40} className="h-10 w-10 object-contain" />
                <span className="hidden sm:inline">جامعة أسوان | بوابة الفعاليات</span>
              </Link>
              <nav className="hidden lg:flex items-center ml-10 space-x-4">
                <Link
                  href="/admin"
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                >
                  لوحة التحكم
                </Link>
                <Link
                  href="/admin/events"
                  className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                >
                  الأحداث
                </Link>
                {session.user?.role === "SECTOR_OFFICER" && (
                  <Link
                    href="/admin/review"
                    className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    المراجعة
                  </Link>
                )}
                {session.user?.role === "PLATFORM_ADMIN" && (
                  <Link
                    href="/admin/users"
                    className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium"
                  >
                    إدارة المستخدمين
                  </Link>
                )}
              </nav>
            </div>

            <div className="flex items-center gap-3">
              <Link href="/" target="_blank" rel="noopener noreferrer" className="hidden sm:inline-flex px-3 py-2 text-sm font-medium text-gray-600 hover:text-primary">الموقع العام</Link>
              <div className="relative">
                <button type="button" onClick={() => setAccountMenuOpen((open) => !open)} className="inline-flex items-center gap-2 rounded-lg border border-border-default bg-surface-card px-3 py-2 text-sm font-medium text-on-surface" aria-expanded={accountMenuOpen}>
                  <span className="material-symbols-outlined text-[20px]">account_circle</span>
                  <span className="hidden sm:inline">{{ PLATFORM_ADMIN: "مدير المنصة", SECTOR_OFFICER: "مسؤول قطاع", FACULTY_OFFICER: "مسؤول كلية" }[session.user?.role || ""] || "الحساب"}</span>
                  <span className="material-symbols-outlined text-[16px]">expand_more</span>
                </button>
                {accountMenuOpen && <div className="absolute left-0 mt-2 w-44 rounded-lg border border-border-default bg-white p-2 shadow-lg" dir="rtl"><p className="px-3 py-2 text-xs text-text-secondary">{session.user?.name}</p><button type="button" onClick={handleSignOut} className="w-full rounded-md px-3 py-2 text-right text-sm text-error hover:bg-error-container/20">تسجيل الخروج</button></div>}
              </div>
            </div>
          </div>
        </div>

        {/* Mobile Navigation Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-4 border-t border-gray-100 animate-slide-down">
            <nav className="flex flex-col space-y-1">
                <Link
                href="/admin"
                className="px-4 py-3 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg text-sm font-medium transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="material-symbols-outlined text-[20px] inline-block mr-2">
                  dashboard
                </span>
                لوحة التحكم
              </Link>
              <Link
                href="/admin/events"
                className="px-4 py-3 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg text-sm font-medium transition-colors"
                onClick={() => setMobileMenuOpen(false)}
              >
                <span className="material-symbols-outlined text-[20px] inline-block mr-2">
                  event
                </span>
                الأحداث
              </Link>
              <Link href="/" target="_blank" rel="noopener noreferrer" className="px-4 py-3 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg text-sm font-medium">الموقع العام</Link>
              {session.user?.role === "SECTOR_OFFICER" && (
                <Link
                  href="/admin/review"
                  className="px-4 py-3 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg text-sm font-medium transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  المراجعة
                </Link>
              )}
              {session.user?.role === "PLATFORM_ADMIN" && (
                <Link
                  href="/admin/users"
                  className="px-4 py-3 text-gray-600 hover:text-gray-900 hover:bg-gray-50 rounded-lg text-sm font-medium transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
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
