"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/auth/auth.store";
import { useEventsStore } from "@/store/events/events.store";
import type { Event } from "@/features/events/types/event.types";
import {
  cn,
  formatDateForDisplay,
  getEventStatusText,
  getEventStatusBadgeClass,
  getEventStatusFromDate,
} from "@/lib/utils";
import Image from "next/image";

export default function AdminDashboard() {
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const {
    events,
    pagination,
    fetchEvents: storeFetchEvents,
  } = useEventsStore();
  const [stats, setStats] = useState({
    total: 0,
    published: 0,
    draft: 0,
    today: 0,
  });
  const [deletePendingId, setDeletePendingId] = useState<string | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      const response = await fetch("/api/admin/stats");
      if (response.ok) {
        const data = await response.json();
        setStats(data);
      }
    } catch (error) {
      console.error("Failed to fetch stats:", error);
    }
  }, []);

  const fetchEvents = useCallback(
    async (page: number) => {
      await storeFetchEvents(page, { pageSize: "10" });
    },
    [storeFetchEvents],
  );

  const handleDeleteEvent = async (event: Event) => {
    if (event.status !== "DRAFT") return;
    if (!window.confirm(`هل تريد حذف الفعالية "${event.title}"؟`)) return;

    setDeletePendingId(event.id);
    setDeleteError(null);
    try {
      const response = await fetch(`/api/admin/events/${event.id}`, {
        method: "DELETE",
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(payload?.error?.message || "فشل حذف الفعالية");
      }
      await fetchEvents(pagination?.page || 1);
      await fetchStats();
    } catch (error) {
      setDeleteError(
        error instanceof Error ? error.message : "فشل حذف الفعالية",
      );
    } finally {
      setDeletePendingId(null);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      void fetchEvents(1);
      void Promise.resolve().then(fetchStats);
    }
  }, [fetchEvents, fetchStats, isAuthenticated]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-surface-page text-on-surface flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-surface-page text-on-surface">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900">توجيه</h1>
            <p className="text-text-secondary mt-2">
              يرجى تسجيل الدخول للوصول إلى لوحة التحكم
            </p>
            <Link
              href="/admin/login"
              className="mt-4 inline-block px-6 py-3 rounded-lg bg-primary-container text-white font-semibold hover:bg-brand-primary-hover transition-colors"
            >
              تسجيل الدخول
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Main Content */}
      <main className="flex-grow p-6 sm:p-6 lg:p-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Total Events Card */}
          <div className="bg-white rounded-xl border border-border-default p-6 shadow-sm hover:shadow-lg transition-all duration-200">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">
                  event
                </span>
              </div>
              <div>
                <p className="text-text-secondary text-sm">إجمالي الفعاليات</p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.total || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Published Events Card */}
          <div className="bg-white rounded-xl border border-border-default p-6 shadow-sm hover:shadow-lg transition-all duration-200">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-success/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">
                  check_circle
                </span>
              </div>
              <div>
                <p className="text-text-secondary text-sm">
                  الفعاليات المنشورة
                </p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.published || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Draft Events Card */}
          <div className="bg-white rounded-xl border border-border-default p-6 shadow-sm hover:shadow-lg transition-all duration-200">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-warning/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">
                  error
                </span>
              </div>
              <div>
                <p className="text-text-secondary text-sm">الفعاليات المسودة</p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.draft || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Today's Events Card */}
          <div className="bg-white rounded-xl border border-border-default p-6 shadow-sm hover:shadow-lg transition-all duration-200">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">
                  calendar_today
                </span>
              </div>
              <div>
                <p className="text-text-secondary text-sm">الفعاليات اليوم</p>
                <p className="text-3xl font-bold text-gray-900">
                  {stats.today || 0}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Events Management Table */}
        <div className="bg-white rounded-2xl border border-border-default p-6 shadow-sm">
          {deleteError && (
            <p className="mb-4 rounded-lg bg-error-container/10 p-3 text-sm text-error" role="alert">
              {deleteError}
            </p>
          )}
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row gap-4 mb-6">
            <Link
              href="/admin/events/create"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-primary-container text-white font-semibold transition-all duration-150"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              إنشاء حدث جديد
            </Link>

            {/* Search & Filters */}
            <div className="flex-1 flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  placeholder="البحث بالعنوان، الكلية، الفئة..."
                  className="w-full h-10 pr-9 pl-4 rounded-lg bg-surface-page border border-border-default focus:border-primary focus:ring-2 focus:ring-primary/20 text-on-surface font-body-md text-body-md transition-all placeholder:text-text-secondary"
                />
                <span className="material-symbols-outlined absolute right-3.5 top-3 text-text-secondary pointer-events-none text-[20px]">
                  search
                </span>
              </div>

              <select className="w-full sm:w-48 h-10 pr-3 pl-8 rounded-lg bg-surface-page border border-border-default focus:border-primary focus:ring-2 focus:ring-primary/20 text-on-surface font-body-md text-body-md appearance-none cursor-pointer">
                <option value="all">جميع الحالات</option>
                <option value="PUBLISHED">منشور</option>
                <option value="DRAFT">مسودة</option>
              </select>

              <select className="w-full sm:w-48 h-10 pr-3 pl-8 rounded-lg bg-surface-page border border-border-default focus:border-primary focus:ring-2 focus:ring-primary/20 text-on-surface font-body-md text-body-md appearance-none cursor-pointer">
                <option value="all">جميع الفئات</option>
                <option value="conference">مؤتمر</option>
                <option value="workshop">ورشة عمل</option>
                <option value="seminar">ندوة</option>
              </select>
            </div>
          </div>

          {/* Events Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full bg-white rounded-lg shadow-sm">
              <thead>
                <tr className="border-b border-border-default text-left text-sm text-text-secondary">
                  <th className="p-4">الصورة</th>
                  <th className="p-4">العنوان</th>
                  <th className="p-4">الكلية</th>
                  <th className="p-4">الفئة</th>
                  <th className="p-4">الحالة</th>
                  <th className="p-4">التاريخ</th>
                  <th className="p-4 text-right">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {events.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="p-8 text-center text-text-secondary"
                    >
                      لا توجد فعاليات لعرضها
                    </td>
                  </tr>
                ) : (
                  events.map((event: Event) => (
                    <tr
                      key={event.id}
                      className="border-b border-border-default hover:bg-surface-subtle"
                    >
                      <td className="p-4">
                        <div className="w-16 h-10 rounded-lg overflow-hidden bg-surface-subtle">
                          <Image
                            src={event.coverImageUrl}
                            alt={event.title}
                            width={64}
                            height={40}
                            className="object-cover"
                            sizes="64px"
                          />
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span className="material-symbols-outlined text-[16px]">
                            event
                          </span>
                          <span className="max-w-xs truncate font-medium">
                            {event.title}
                          </span>
                        </div>
                      </td>
                      <td className="p-4">{event.faculty?.name || "—"}</td>
                      <td className="p-4">{event.category?.name || "—"}</td>
                      <td className="p-4">
                        <span
                          className={cn(
                            "status-badge",
                            getEventStatusBadgeClass(
                              getEventStatusFromDate(
                                new Date(event.startAt),
                                new Date(event.endAt),
                              ),
                            ),
                          )}
                        >
                          {getEventStatusText(
                            getEventStatusFromDate(
                              new Date(event.startAt),
                              new Date(event.endAt),
                            ),
                          )}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="text-sm">
                          {formatDateForDisplay(event.startAt)}
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/admin/events/${event.id}/preview`}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border-default text-text-secondary hover:bg-surface-subtle text-sm font-medium transition-colors"
                          >
                            <span className="material-symbols-outlined text-[16px]">
                              visibility
                            </span>
                            معاينة
                          </Link>
                          {event.status === "DRAFT" && (
                            <Link
                              href={`/admin/events/${event.id}/edit`}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-primary-container text-white text-sm font-medium transition-colors hover:bg-brand-primary-hover"
                            >
                              <span className="material-symbols-outlined text-[16px]">
                                edit
                              </span>
                              تعديل
                            </Link>
                          )}
                          {event.status === "DRAFT" && (
                            <button
                              type="button"
                              disabled={deletePendingId === event.id}
                              onClick={() => void handleDeleteEvent(event)}
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-error text-error hover:bg-error-container/10 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60"
                            >
                            <span className="material-symbols-outlined text-[16px]">
                              delete
                            </span>
                              {deletePendingId === event.id ? "جاري الحذف..." : "حذف"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="mt-6 flex justify-center items-center gap-2">
              {pagination.page > 1 && (
                <button
                  onClick={() => fetchEvents(pagination.page - 1)}
                  className="px-4 py-2 rounded-lg border border-border-default text-text-secondary hover:bg-surface-subtle transition-colors"
                >
                  <span className="material-symbols-outlined">
                    chevron_right
                  </span>
                </button>
              )}
              <span className="px-4 text-sm text-text-secondary">
                صفحة {pagination.page} من {pagination.totalPages}
              </span>
              {pagination.page < pagination.totalPages && (
                <button
                  onClick={() => fetchEvents(pagination.page + 1)}
                  className="px-4 py-2 rounded-lg border border-border-default text-text-secondary hover:bg-surface-subtle transition-colors"
                >
                  <span className="material-symbols-outlined">
                    chevron_left
                  </span>
                </button>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
