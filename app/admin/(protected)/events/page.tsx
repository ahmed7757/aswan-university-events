"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useEventsStore } from "@/store/events/events.store";
import type { Event } from "@/features/events/types/event.types";
import { formatDateForDisplay } from "@/lib/utils";

function workflowStatus(status: Event["status"]) {
  switch (status) {
    case "DRAFT":
      return "مسودة";
    case "PUBLISHED":
      return "منشورة";
    default:
      return status;
  }
}

function workflowClass(status: Event["status"]) {
  return status === "DRAFT"
    ? "bg-warning/10 text-warning"
    : "bg-success/10 text-success";
}

export default function AdminEventsPage() {
  const { events, pagination, isLoading, error, fetchEvents } = useEventsStore();
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const loadEvents = useCallback(
    (page: number) => fetchEvents(page, { pageSize: "10" }),
    [fetchEvents],
  );

  useEffect(() => {
    void loadEvents(1);
  }, [loadEvents]);

  const handleDelete = async (event: Event) => {
    if (event.status !== "DRAFT") return;
    if (!window.confirm(`هل تريد حذف الفعالية "${event.title}"؟`)) return;

    setPendingAction(`delete:${event.id}`);
    setActionError(null);
    try {
      const response = await fetch(`/api/admin/events/${event.id}`, {
        method: "DELETE",
      });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(payload?.error?.message || "فشل حذف الفعالية");
      }
      await loadEvents(pagination?.page || 1);
    } catch (deleteFailure) {
      setActionError(
        deleteFailure instanceof Error ? deleteFailure.message : "فشل حذف الفعالية",
      );
    } finally {
      setPendingAction(null);
    }
  };

  const handleSubmit = async (event: Event) => {
    if (event.status !== "DRAFT") return;
    if (!window.confirm(`هل تريد إرسال الفعالية "${event.title}" للمراجعة؟`)) return;

    setPendingAction(`submit:${event.id}`);
    setActionError(null);
    try {
      const response = await fetch(`/api/admin/events/${event.id}/submit`, { method: "POST" });
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(payload?.error?.message || "فشل إرسال الفعالية للمراجعة");
      }
      await loadEvents(pagination?.page || 1);
    } catch (submitFailure) {
      setActionError(
        submitFailure instanceof Error ? submitFailure.message : "فشل إرسال الفعالية للمراجعة",
      );
    } finally {
      setPendingAction(null);
    }
  };

  return (
    <main dir="rtl" className="min-h-screen bg-surface-page p-6 text-on-surface sm:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">الأحداث</h1>
            <p className="mt-2 text-text-secondary">إدارة الأحداث بحسب صلاحيات حسابك</p>
          </div>
          <Link
            href="/admin/events/create"
            className="inline-flex items-center justify-center rounded-lg bg-primary-container px-4 py-2 font-semibold text-white hover:bg-brand-primary-hover"
          >
            إنشاء حدث جديد
          </Link>
        </div>

        {actionError && (
          <p className="mb-4 rounded-lg bg-error-container/10 p-3 text-error" role="alert">
            {actionError}
          </p>
        )}

        <section className="overflow-hidden rounded-2xl border border-border-default bg-white shadow-sm">
          {isLoading ? (
            <div className="p-12 text-center text-text-secondary">جارٍ تحميل الأحداث...</div>
          ) : error ? (
            <div className="p-12 text-center text-error" role="alert">
              تعذر تحميل الأحداث. يرجى المحاولة مرة أخرى.
            </div>
          ) : events.length === 0 ? (
            <div className="p-12 text-center text-text-secondary">لا توجد فعاليات ضمن النطاق المسموح لحسابك.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-right">
                <thead className="border-b border-border-default text-sm text-text-secondary">
                  <tr>
                    <th className="p-4">العنوان</th>
                    <th className="p-4">الكلية</th>
                    <th className="p-4">الفئة</th>
                    <th className="p-4">حالة النشر</th>
                    <th className="p-4">التوقيت</th>
                    <th className="p-4">الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((event) => (
                    <tr key={event.id} className="border-b border-border-default last:border-0">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <Image
                            src={event.coverImageUrl}
                            alt={event.title}
                            width={56}
                            height={40}
                            className="h-10 w-14 rounded object-cover"
                          />
                          <span className="max-w-xs truncate font-medium">{event.title}</span>
                        </div>
                      </td>
                      <td className="p-4">{event.faculty?.name || "—"}</td>
                      <td className="p-4">{event.category?.name || "—"}</td>
                      <td className="p-4">
                        <span className={`rounded-full px-3 py-1 text-sm ${workflowClass(event.status)}`}>
                          {workflowStatus(event.status)}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className="text-sm text-text-secondary">
                          {new Date(event.startAt) > new Date() ? "قادم" : "منتهٍ"}
                        </span>
                        <div className="text-xs text-text-secondary">{formatDateForDisplay(event.startAt)}</div>
                      </td>
                      <td className="p-4">
                        <div className="flex flex-wrap gap-2">
                          <Link
                            href={`/admin/events/${event.id}/preview`}
                            className="rounded-lg border border-border-default px-3 py-1.5 text-sm text-text-secondary hover:bg-surface-subtle"
                          >
                            معاينة
                          </Link>
                          {event.status === "DRAFT" && (
                            <>
                              <Link
                                href={`/admin/events/${event.id}/edit`}
                                className="rounded-lg bg-primary-container px-3 py-1.5 text-sm text-white hover:bg-brand-primary-hover"
                              >
                                تعديل
                              </Link>
                              <button
                                type="button"
                                disabled={pendingAction !== null}
                                onClick={() => void handleDelete(event)}
                                className="rounded-lg border border-error px-3 py-1.5 text-sm text-error disabled:opacity-60"
                              >
                                {pendingAction === `delete:${event.id}` ? "جاري الحذف..." : "حذف"}
                              </button>
                              <button
                                type="button"
                                disabled={pendingAction !== null}
                                onClick={() => void handleSubmit(event)}
                                className="rounded-lg border border-primary px-3 py-1.5 text-sm text-primary disabled:opacity-60"
                              >
                                {pendingAction === `submit:${event.id}` ? "جاري الإرسال..." : "إرسال للمراجعة"}
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {pagination && pagination.totalPages > 1 && (
          <div className="mt-6 flex items-center justify-center gap-4">
            <button
              type="button"
              disabled={pagination.page <= 1 || isLoading}
              onClick={() => void loadEvents(pagination.page - 1)}
              className="rounded-lg border border-border-default px-4 py-2 disabled:opacity-50"
            >
              السابق
            </button>
            <span className="text-sm text-text-secondary">
              صفحة {pagination.page} من {pagination.totalPages}
            </span>
            <button
              type="button"
              disabled={pagination.page >= pagination.totalPages || isLoading}
              onClick={() => void loadEvents(pagination.page + 1)}
              className="rounded-lg border border-border-default px-4 py-2 disabled:opacity-50"
            >
              التالي
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
