import Link from "next/link";
import { redirect } from "next/navigation";
import { calculateEventDuration } from "@/lib/utils";
import { getEventStatusLabel } from "@/features/events/lib/status-labels";
import { loadAdminEventForActor } from "@/server/admin/admin-event";
import { AuthError, requireActor } from "@/server/auth/actor";
import { ArrowRight, ExternalLink, Pencil } from "lucide-react";
import Icon from "@/features/ui/Icon";
import { ButtonLink } from "@/features/ui/Button";
import { Card } from "@/features/ui/Card";
import { ErrorState } from "@/features/ui/EmptyState";
import { EventDetail } from "@/features/events/ui/EventDetail";

/**
 * Admin preview (P2-12): renders the exact shared EventDetail article the
 * public page renders, so what staff see is what students get. Admin-only
 * extras (status, duration, registration link text, actions) sit outside
 * the shared article.
 */
export default async function EventPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  let event: Awaited<ReturnType<typeof loadAdminEventForActor>> = null;

  try {
    const actor = await requireActor();
    event = await loadAdminEventForActor(actor, id);
  } catch (error) {
    if (error instanceof AuthError && error.status === 401) {
      redirect("/admin/login");
    }
    if (!(error instanceof AuthError && error.status === 403)) {
      throw error;
    }
  }

  if (!event) {
    return (
      <div className="mx-auto max-w-container-page page-gutter py-section">
        <Card>
          <ErrorState
            message="تعذر تحميل الفعالية. الفعالية غير موجودة أو غير متاحة لحسابك."
            action={
              <ButtonLink href="/admin/events" size="lg">
                <Icon icon={ArrowRight} size={20} />
                العودة إلى القائمة
              </ButtonLink>
            }
          />
        </Card>
      </div>
    );
  }

  const { label: status, className: statusClass } = getEventStatusLabel(event.status);

  return (
    <div dir="rtl">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <p className="flex flex-wrap items-center gap-3 text-headline-lg font-bold text-on-surface">
          معاينة الفعالية
          <span className={`status-badge ${statusClass}`}>{status}</span>
        </p>
        <Link
          href="/admin/events"
          className="inline-flex min-h-11 shrink-0 items-center gap-1 px-2 text-sm font-medium text-text-secondary hover:text-primary"
        >
          <Icon icon={ArrowRight} size={18} />
          العودة إلى الفعاليات
        </Link>
      </div>

      <div className="mx-auto max-w-4xl">
        <EventDetail event={event} facultyHref={null} />

        {/* Admin-only extras, outside the shared public article */}
        <Card panel className="mt-8 p-6 shadow-sm sm:p-8">
          <h2 className="mb-4 text-lg font-bold text-on-surface sm:text-headline-sm">
            معلومات إضافية
          </h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="min-w-0">
              <span className="mb-1 block text-xs text-text-secondary">المدة</span>
              <span className="block font-medium text-on-surface">
                {calculateEventDuration(event.startAt, event.endAt)}
              </span>
            </div>
            <div className="min-w-0">
              <span className="mb-1 block text-xs text-text-secondary">الفئة</span>
              <span className="block break-words font-medium text-on-surface">
                {event.category?.name || "—"}
              </span>
            </div>
            <div className="min-w-0">
              <span className="mb-1 block text-xs text-text-secondary">الكلية</span>
              <span className="block break-words font-medium text-on-surface">
                {event.faculty?.name || "—"}
              </span>
            </div>
            <div className="min-w-0">
              <span className="mb-1 block text-xs text-text-secondary">رابط التسجيل</span>
              <span className="block min-w-0 break-words font-medium text-on-surface [overflow-wrap:anywhere]">
                {event.registrationUrl || "—"}
              </span>
            </div>
          </div>
        </Card>

        <div className="mt-8 flex flex-col gap-4 sm:flex-row">
          {(event.status === "DRAFT" || event.status === "REJECTED") && (
            <ButtonLink href={`/admin/events/${event.id}/edit`} size="lg" className="flex-1">
              <Icon icon={Pencil} size={20} />
              <span>تعديل الفعالية</span>
            </ButtonLink>
          )}
          {event.status === "PUBLISHED" ? (
            <ButtonLink
              href={`/events/${event.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              variant="secondary"
              size="lg"
              className="flex-1 text-text-secondary hover:border-primary hover:text-primary"
            >
              <Icon icon={ExternalLink} size={20} />
              <span>عرض في الموقع العام</span>
            </ButtonLink>
          ) : (
            <p className="flex-1 self-center text-sm text-text-secondary">
              لن تظهر للطلاب قبل النشر
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
