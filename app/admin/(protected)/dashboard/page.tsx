"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/store/auth/auth.store";
import { useEventsStore } from "@/store/events/events.store";
import type { Event } from "@/features/events/types/event.types";
import {
  cn,
  formatDateForDisplay,
} from "@/lib/utils";
import { PageHeading } from "@/features/admin/ui/PageHeading";
import { getEventStatusLabel } from "@/features/events/lib/status-labels";
import { EventThumbnail } from "@/features/admin/ui/EventThumbnail";
import {
  DashboardSkeleton,
  DataTableSkeleton,
  ADMIN_EVENT_TABLE_COLUMNS,
} from "@/features/loading/ui/skeletons";


export default function AdminDashboard() {
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const {
    events,
    pagination,
    isLoading: eventsLoading,
    fetchEvents: storeFetchEvents,
  } = useEventsStore();
  const [stats, setStats] = useState({
    total: 0,
    published: 0,
    draft: 0,
    today: 0,
  });
  // Only the first stats load shows the full dashboard skeleton; later
  // refreshes (e.g. after deleting an event) update the numbers in place.
  const [isStatsLoading, setIsStatsLoading] = useState(true);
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
    } finally {
      setIsStatsLoading(false);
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

  if (authLoading || (isAuthenticated && isStatsLoading)) {
    return <DashboardSkeleton />;
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-surface-page text-on-surface">
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-on-surface">توجيه</h1>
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
      <div dir="rtl">
        <PageHeading
          title="نظرة عامة"
          description="إدارة الأحداث بحسب صلاحيات حسابك"
          action={<Link href="/admin/events/create" className="inline-flex items-center gap-2 rounded-lg bg-primary-container px-4 py-2 font-semibold text-white">إنشاء حدث جديد</Link>}
        />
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
                <p className="text-3xl font-bold text-on-surface">
                  {stats.total || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Published Events Card */}
          <div className="bg-white rounded-xl border border-border-default p-6 shadow-sm hover:shadow-lg transition-all duration-200">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-state-success/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">
                  check_circle
                </span>
              </div>
              <div>
                <p className="text-text-secondary text-sm">
                  الفعاليات المنشورة
                </p>
                <p className="text-3xl font-bold text-on-surface">
                  {stats.published || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Draft Events Card */}
          <div className="bg-white rounded-xl border border-border-default p-6 shadow-sm hover:shadow-lg transition-all duration-200">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-state-warning/10 flex items-center justify-center">
                <span className="material-symbols-outlined text-[24px]">
                  error
                </span>
              </div>
              <div>
                <p className="text-text-secondary text-sm">الفعاليات المسودة</p>
                <p className="text-3xl font-bold text-on-surface">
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
                <p className="text-3xl font-bold text-on-surface">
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
            <Link href="/admin/events" className="inline-flex items-center rounded-lg border border-border-default px-4 py-2 text-sm font-semibold text-primary">عرض كل الأحداث</Link>
          </div>

          {/* Events Table */}
          {eventsLoading ? (
            <DataTableSkeleton
              columns={ADMIN_EVENT_TABLE_COLUMNS}
              rows={5}
              label="جارٍ تحميل الأحداث…"
            />
          ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full table-fixed bg-white rounded-lg shadow-sm">
              <thead>
                <tr className="border-b border-border-default text-start text-sm text-text-secondary">
                  <th className="w-20 p-4 text-start">الصورة</th><th className="w-1/4 p-4 text-start">العنوان</th><th className="w-1/6 p-4 text-start">الكلية</th><th className="w-1/6 p-4 text-start">الفئة</th><th className="w-1/6 px-4 py-4 text-center">الحالة</th><th className="w-1/6 p-4 text-start">التاريخ</th><th className="w-48 p-4 text-start">الإجراءات</th>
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
                        <EventThumbnail src={event.coverImageUrl} alt={event.title} />
                      </td>
                      <td className="p-4 text-start">
                        <span className="max-w-xs truncate font-medium">{event.title}</span>
                      </td>
                      <td className="p-4 text-start">{event.faculty?.name || "—"}</td>
                      <td className="p-4 text-start">{event.category?.name || "—"}</td>
                      <td className="px-4 py-4 text-center">
                        <span
                          className={cn(
                            "status-badge",
                            getEventStatusLabel(event.status).className,
                          )}
                        >
                          {getEventStatusLabel(event.status).label}
                        </span>
                      </td>
                      <td className="p-4 text-start">
                        <span className="text-sm">
                          {formatDateForDisplay(event.startAt)}
                        </span>
                      </td>
                      <td className="p-4 text-start">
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
          )}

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
      </div>
  );
}
