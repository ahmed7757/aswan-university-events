"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useEventsStore } from "@/store/events/events.store";
import type { Event } from "@/features/events/types/event.types";
import { formatCairoDate } from "@/lib/dates";
import { getEventStatusLabel } from "@/features/events/lib/status-labels";
import { PageHeading } from "@/features/admin/ui/PageHeading";
import { CalendarDays } from "lucide-react";
import { EmptyState, Spinner } from "@/features/ui/EmptyState";
import { EventThumbnail } from "@/features/admin/ui/EventThumbnail";
import { AdminCardRow } from "@/features/admin/ui/AdminCardRow";
import { DataTableSkeleton, ADMIN_EVENT_TABLE_COLUMNS } from "@/features/loading/ui/skeletons";
import { ConfirmDialog } from "@/features/admin/ui/ConfirmDialog";


export default function AdminEventsPage() {
  const { events, pagination, isLoading, error, fetchEvents } = useEventsStore();
  const [pendingAction, setPendingAction] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<{
    event: Event;
    action: "delete" | "submit";
  } | null>(null);

  const loadEvents = useCallback(
    (page: number) => fetchEvents(page, { pageSize: "10" }),
    [fetchEvents],
  );

  useEffect(() => {
    void loadEvents(1);
  }, [loadEvents]);

  const handleDelete = async (event: Event) => {
    if (event.status !== "DRAFT") return;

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
      setConfirmTarget(null);
    }
  };

  const handleSubmit = async (event: Event) => {
    if (event.status !== "DRAFT") return;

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
      setConfirmTarget(null);
    }
  };

  const renderActions = (event: Event) => (
    <div className="flex flex-wrap gap-2">
  <Link
    href={`/admin/events/${event.id}/preview`}
    aria-label={`معاينة الفعالية ${event.title}`}
    className="inline-flex min-h-11 items-center rounded-lg border border-border-default px-3 py-1.5 text-sm text-text-secondary hover:bg-surface-subtle"
  >
    معاينة
  </Link>
  {(event.status === "DRAFT" || event.status === "REJECTED") && (
    <Link
      href={`/admin/events/${event.id}/edit`}
      aria-label={`تعديل الفعالية ${event.title}`}
      className="inline-flex min-h-11 items-center rounded-lg bg-primary-container px-3 py-1.5 text-sm text-on-primary hover:bg-brand-primary-hover"
    >
      تعديل
    </Link>
  )}
  {event.status === "DRAFT" && (
    <>
      <button
        type="button"
        disabled={pendingAction !== null}
        aria-label={`حذف الفعالية ${event.title}`}
        onClick={() => setConfirmTarget({ event, action: "delete" })}
        className="inline-flex min-h-11 items-center rounded-lg border border-error px-3 py-1.5 text-sm text-error disabled:opacity-60"
      >
        {pendingAction === `delete:${event.id}` ? <span className="inline-flex items-center gap-2"><Spinner />جاري الحذف...</span> : "حذف"}
      </button>
      <button
        type="button"
        disabled={pendingAction !== null}
        aria-label={`إرسال الفعالية ${event.title} للمراجعة`}
        onClick={() => setConfirmTarget({ event, action: "submit" })}
        className="inline-flex min-h-11 items-center rounded-lg border border-primary px-3 py-1.5 text-sm text-primary disabled:opacity-60"
      >
        {pendingAction === `submit:${event.id}` ? <span className="inline-flex items-center gap-2"><Spinner />جاري الإرسال...</span> : "إرسال للمراجعة"}
      </button>
    </>
  )}
</div>
  );

  return (
    <div dir="rtl" className="min-h-screen bg-surface-page text-on-surface">
      <div className="mx-auto max-w-container-page">
        <PageHeading
          title="الفعاليات"
          description="إدارة الفعاليات بحسب صلاحيات حسابك"
          action={<Link
            href="/admin/events/create"
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary-container px-4 py-2 font-semibold text-on-primary hover:bg-brand-primary-hover"
          >
            إنشاء حدث جديد
          </Link>}
        />

        {actionError && (
          <p className="mb-4 rounded-lg bg-error-container/10 p-3 text-error" role="alert">
            {actionError}
          </p>
        )}

        <section className="overflow-hidden rounded-2xl border border-border-default bg-surface-card">
          {isLoading ? (
            <DataTableSkeleton columns={ADMIN_EVENT_TABLE_COLUMNS} label="جارٍ تحميل الفعاليات…" />
          ) : error ? (
            <div className="flex flex-col items-center gap-3 p-12 text-center text-error" role="alert">
              <p>تعذر تحميل الفعاليات. يرجى المحاولة مرة أخرى.</p>
              <button type="button" onClick={() => void loadEvents(1)} className="inline-flex min-h-11 items-center rounded-lg border border-border-default px-4 py-2 text-sm font-semibold text-text-secondary">المحاولة مرة أخرى</button>
            </div>
          ) : events.length === 0 ? (
            <EmptyState icon={CalendarDays} message="لا توجد فعاليات ضمن النطاق المسموح لحسابك." action={<Link href="/admin/events/create" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary-container px-4 py-2 font-semibold text-on-primary hover:bg-brand-primary-hover">إنشاء حدث جديد</Link>} />
          ) : (
            <>
            <ul className="divide-y divide-border-default md:hidden">
              {events.map((event) => (
                <AdminCardRow
                  key={event.id}
                  thumbnail={<EventThumbnail src={event.coverImageUrl} alt={event.title} />}
                  title={event.title}
                  meta={event.faculty?.name || "—"}
                  badge={
                    <span className={`status-badge ${getEventStatusLabel(event.status).className}`}>
                      {getEventStatusLabel(event.status).label}
                    </span>
                  }
                  extra={
                    <>
                      <span className="text-xs tabular-nums text-text-secondary">{formatCairoDate(event.startAt)}</span>
                      {event.status === "REJECTED" && event.reviewNote && (
                        <span className="w-full text-xs text-error">سبب الرفض: {event.reviewNote}</span>
                      )}
                    </>
                  }
                  actions={renderActions(event)}
                />
              ))}
            </ul>
            <div className="hidden overflow-x-auto md:block">
              <table className="min-w-full table-fixed text-start">
                <caption className="sr-only">الفعاليات</caption>
                <thead className="border-b border-border-default text-sm text-text-secondary">
                    <tr className="text-start">
                      <th scope="col" className="hidden w-20 p-4 text-start lg:table-cell">الصورة</th><th scope="col" className="w-1/4 p-4 text-start">العنوان</th><th scope="col" className="w-1/6 p-4 text-start">الكلية</th><th scope="col" className="hidden w-1/6 p-4 text-start lg:table-cell">الفئة</th><th scope="col" className="w-1/6 px-4 py-4 text-center">حالة النشر</th><th scope="col" className="hidden w-1/6 p-4 text-start lg:table-cell">التوقيت</th><th scope="col" className="w-48 p-4 text-start">الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {events.map((event) => (
                    <tr key={event.id} className="border-b border-border-default last:border-0">
                      <td className="hidden p-4 lg:table-cell">
                        <EventThumbnail src={event.coverImageUrl} alt={event.title} />
                      </td>
                      <td className="p-4 text-start">
                        <span className="break-words font-medium">{event.title}</span>
                      </td>
                      <td className="p-4 text-start">{event.faculty?.name || "—"}</td>
                      <td className="hidden p-4 text-start lg:table-cell">{event.category?.name || "—"}</td>
                      <td className="px-4 py-4 text-center">
                        <span className={`status-badge ${getEventStatusLabel(event.status).className}`}>
                          {getEventStatusLabel(event.status).label}
                        </span>
                      </td>
                      <td className="hidden p-4 text-start lg:table-cell">
                        <div className="text-xs tabular-nums text-text-secondary">{formatCairoDate(event.startAt)}</div>
                        {event.status === "REJECTED" && event.reviewNote && (
                          <div className="mt-1 text-xs text-error">سبب الرفض: {event.reviewNote}</div>
                        )}
                      </td>
                      <td className="p-4 text-start">
                        {renderActions(event)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </>
          )}
        </section>

        {pagination && pagination.totalPages > 1 && (
          <div className="mt-6 flex items-center justify-center gap-4">
            <button
              type="button"
              disabled={pagination.page <= 1 || isLoading}
              onClick={() => void loadEvents(pagination.page - 1)}
              className="inline-flex min-h-11 items-center rounded-lg border border-border-default px-4 py-2 disabled:opacity-50"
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
              className="inline-flex min-h-11 items-center rounded-lg border border-border-default px-4 py-2 disabled:opacity-50"
            >
              التالي
            </button>
          </div>
        )}
        {confirmTarget && (
          <ConfirmDialog
            title={confirmTarget.action === "delete" ? "حذف الفعالية" : "إرسال للمراجعة"}
            description={
              confirmTarget.action === "delete"
                ? `هل تريد حذف الفعالية "${confirmTarget.event.title}"؟`
                : `هل تريد إرسال الفعالية "${confirmTarget.event.title}" للمراجعة؟`
            }
            confirmLabel={confirmTarget.action === "delete" ? "حذف" : "إرسال للمراجعة"}
            tone={confirmTarget.action === "delete" ? "danger" : "primary"}
            pending={pendingAction !== null}
            onClose={() => setConfirmTarget(null)}
            onConfirm={() =>
              void (confirmTarget.action === "delete"
                ? handleDelete(confirmTarget.event)
                : handleSubmit(confirmTarget.event))
            }
          />
        )}
      </div>
    </div>
  );
}
