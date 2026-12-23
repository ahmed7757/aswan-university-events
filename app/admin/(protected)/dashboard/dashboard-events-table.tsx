"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEventsStore } from "@/store/events/events.store";
import type { Event } from "@/features/events/types/event.types";
import {
  cn,
} from "@/lib/utils";
import { formatCairoDate } from "@/lib/dates";
import { getEventStatusLabel } from "@/features/events/lib/status-labels";
import { EventThumbnail } from "@/features/admin/ui/EventThumbnail";
import { AdminCardRow } from "@/features/admin/ui/AdminCardRow";
import {
  DataTableSkeleton,
  ADMIN_EVENT_TABLE_COLUMNS,
} from "@/features/loading/ui/skeletons";
import { ChevronLeft, ChevronRight, Eye, Pencil, Trash2 } from 'lucide-react'
import Icon from '@/features/ui/Icon'
import { CalendarDays } from 'lucide-react'
import { EmptyState } from '@/features/ui/EmptyState'
import { ConfirmDialog } from "@/features/admin/ui/ConfirmDialog";


export function DashboardEventsTable() {
  const router = useRouter();
  const {
    events,
    pagination,
    isLoading: eventsLoading,
    fetchEvents: storeFetchEvents,
  } = useEventsStore();
  const [deletePendingId, setDeletePendingId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Event | null>(null);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const fetchEvents = useCallback(
    async (page: number) => {
      await storeFetchEvents(page, { pageSize: "10" });
    },
    [storeFetchEvents],
  );

  const handleDeleteEvent = async (event: Event) => {
    if (event.status !== "DRAFT") return;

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
      router.refresh();
    } catch (error) {
      setDeleteError(
        error instanceof Error ? error.message : "فشل حذف الفعالية",
      );
    } finally {
      setDeletePendingId(null);
      setDeleteTarget(null);
    }
  };

  useEffect(() => {
    void fetchEvents(1);
  }, [fetchEvents]);

  const renderActions = (event: Event) => (
    <div className="flex flex-wrap items-center gap-2">
      <Link
        href={`/admin/events/${event.id}/preview`}
        aria-label={`معاينة الفعالية ${event.title}`}
        className="inline-flex min-h-11 items-center gap-1 px-3 py-1.5 rounded-lg border border-border-default text-text-secondary hover:bg-surface-subtle text-sm font-medium transition-colors"
      >
        <Icon icon={Eye} size={16} />
        معاينة
      </Link>
      {event.status === "DRAFT" && (
        <Link
          href={`/admin/events/${event.id}/edit`}
          aria-label={`تعديل الفعالية ${event.title}`}
          className="inline-flex min-h-11 items-center gap-1 px-3 py-1.5 rounded-lg bg-primary-container text-on-primary text-sm font-medium transition-colors hover:bg-brand-primary-hover"
        >
          <Icon icon={Pencil} size={16} />
          تعديل
        </Link>
      )}
      {event.status === "DRAFT" && (
        <button
          type="button"
          disabled={deletePendingId === event.id}
          aria-label={`حذف الفعالية ${event.title}`}
          onClick={() => setDeleteTarget(event)}
          className="inline-flex min-h-11 items-center gap-1 px-3 py-1.5 rounded-lg border border-error text-error hover:bg-error-container/10 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Icon icon={Trash2} size={16} />
          {deletePendingId === event.id ? "جاري الحذف..." : "حذف"}
        </button>
      )}
    </div>
  );

  return (
        <div className="overflow-hidden bg-surface-card rounded-2xl border border-border-default">
          {deleteError && (
            <p className="mx-6 mt-6 rounded-lg bg-error-container/10 p-3 text-sm text-error" role="alert">
              {deleteError}
            </p>
          )}
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row gap-4 px-6 pt-6 mb-6">
            <Link href="/admin/events" className="inline-flex min-h-11 items-center rounded-lg border border-border-default px-4 py-2 text-sm font-semibold text-primary">عرض كل الفعاليات</Link>
          </div>

          {/* Events Table */}
          {eventsLoading ? (
            <div className="px-6 pb-6"><DataTableSkeleton
              columns={ADMIN_EVENT_TABLE_COLUMNS}
              rows={5}
              label="جارٍ تحميل الفعاليات…"
            /></div>
          ) : events.length === 0 ? (
            <EmptyState icon={CalendarDays} message="لا توجد فعاليات لعرضها" action={<Link href="/admin/events/create" className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary-container px-4 py-2 font-semibold text-on-primary hover:bg-brand-primary-hover">إنشاء حدث جديد</Link>} />
          ) : (
          <>
          <ul className="divide-y divide-border-default md:hidden">
            {events.map((event: Event) => (
              <AdminCardRow
                key={event.id}
                thumbnail={<EventThumbnail src={event.coverImageUrl} alt={event.title} />}
                title={event.title}
                meta={[event.faculty?.name, event.category?.name].filter(Boolean).join(" · ") || "—"}
                badge={
                  <span className={cn("status-badge", getEventStatusLabel(event.status).className)}>
                    {getEventStatusLabel(event.status).label}
                  </span>
                }
                extra={<span className="text-xs tabular-nums text-text-secondary">{formatCairoDate(event.startAt)}</span>}
                actions={renderActions(event)}
              />
            ))}
          </ul>
          <div className="hidden overflow-x-auto px-6 pb-6 md:block">
            <table className="min-w-full table-fixed bg-surface-card rounded-lg">
              <caption className="sr-only">أحدث الفعاليات</caption>
              <thead>
                <tr className="border-b border-border-default text-start text-sm text-text-secondary">
                  <th scope="col" className="hidden w-20 p-4 text-start lg:table-cell">الصورة</th><th scope="col" className="w-1/4 p-4 text-start">العنوان</th><th scope="col" className="w-1/6 p-4 text-start">الكلية</th><th scope="col" className="hidden w-1/6 p-4 text-start lg:table-cell">الفئة</th><th scope="col" className="w-1/6 px-4 py-4 text-center">الحالة</th><th scope="col" className="hidden w-1/6 p-4 text-start lg:table-cell">التاريخ</th><th scope="col" className="w-48 p-4 text-start">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event: Event) => (
                    <tr
                      key={event.id}
                      className="border-b border-border-default hover:bg-surface-subtle"
                    >
                      <td className="hidden p-4 lg:table-cell">
                        <EventThumbnail src={event.coverImageUrl} alt={event.title} />
                      </td>
                      <td className="p-4 text-start">
                        <span className="break-words font-medium">{event.title}</span>
                      </td>
                      <td className="p-4 text-start">{event.faculty?.name || "—"}</td>
                      <td className="hidden p-4 text-start lg:table-cell">{event.category?.name || "—"}</td>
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
                      <td className="hidden p-4 text-start lg:table-cell">
                        <span className="text-sm tabular-nums">
                          {formatCairoDate(event.startAt)}
                        </span>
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

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex justify-center items-center gap-2 px-6 pb-6">
              {pagination.page > 1 && (
                <button
                  onClick={() => fetchEvents(pagination.page - 1)}
                  aria-label="الصفحة السابقة"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center px-4 py-2 rounded-lg border border-border-default text-text-secondary hover:bg-surface-subtle transition-colors"
                >
                  <Icon icon={ChevronRight} size={16} />
                </button>
              )}
              <span className="px-4 text-sm text-text-secondary">
                صفحة {pagination.page} من {pagination.totalPages}
              </span>
              {pagination.page < pagination.totalPages && (
                <button
                  onClick={() => fetchEvents(pagination.page + 1)}
                  aria-label="الصفحة التالية"
                  className="inline-flex min-h-11 min-w-11 items-center justify-center px-4 py-2 rounded-lg border border-border-default text-text-secondary hover:bg-surface-subtle transition-colors"
                >
                  <Icon icon={ChevronLeft} size={16} />
                </button>
              )}
            </div>
          )}
          {deleteTarget && (
            <ConfirmDialog
              title="حذف الفعالية"
              description={`هل تريد حذف الفعالية "${deleteTarget.title}"؟`}
              confirmLabel="حذف"
              tone="danger"
              pending={deletePendingId !== null}
              onClose={() => setDeleteTarget(null)}
              onConfirm={() => void handleDeleteEvent(deleteTarget)}
            />
          )}
        </div>
  );
}
