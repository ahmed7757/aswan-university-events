import Link from "next/link";
import Image from "next/image";
import { redirect } from "next/navigation";
import { calculateEventDuration } from "@/lib/utils";
import { formatCairoDate } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { getEventStatusLabel } from "@/features/events/lib/status-labels";
import { loadAdminEventForActor } from "@/server/admin/admin-event";
import { AuthError, requireActor } from "@/server/auth/actor";
import { ArrowLeft, ArrowRight, CalendarCheck, CalendarDays, ExternalLink, Landmark, MapPin, Pencil, Video } from 'lucide-react'
import Icon from '@/features/ui/Icon'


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
      <div className="min-h-screen bg-surface-page">
        <div className="max-w-container-page mx-auto page-gutter py-section text-center">
          <h1 className="text-headline-lg font-bold text-on-surface mb-4 text-balance">
            تعذر تحميل الفعالية
          </h1>
          <p className="text-text-secondary mb-8">
            الفعالية غير موجودة أو غير متاحة لحسابك
          </p>
          <Link
            href="/admin/events"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary-container text-on-primary font-semibold hover:bg-brand-primary-hover transition-colors"
          >
            <Icon icon={ArrowLeft} size={20} />
            العودة إلى القائمة
          </Link>
        </div>
      </div>
    );
  }

  const { label: status, className: statusClass } = getEventStatusLabel(
    event.status,
  );

  return (
    <>
      <div
        className="mb-8 flex flex-wrap items-center justify-between gap-x-4 gap-y-2"
        dir="rtl"
      >
        <h1 className="min-w-0 text-headline-lg font-bold text-on-surface text-balance">
          {event.title}
        </h1>
        <Link
          href="/admin/events"
          className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-text-secondary hover:text-primary"
        >
          <Icon icon={ArrowRight} size={18} />
          العودة إلى الفعاليات
        </Link>
      </div>
      {/* Event content */}
      <div>
        <div className="max-w-4xl mx-auto">
          {/* Event Card - Preview as it appears on public site */}
          <div className="bg-surface-card rounded-2xl border border-border-default shadow-sm overflow-hidden mb-8">
            <div className="relative aspect-video w-full overflow-hidden">
              <Image
                src={event.coverImageUrl}
                alt={event.title}
                fill
                sizes="(min-width: 1024px) 896px, (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)"
                className="object-cover"
                priority
              />
              <span
                className={cn(
                  "absolute top-4 start-4 status-badge bg-surface-card",
                  statusClass,
                )}
              >
                {status}
              </span>
              <div className="absolute bottom-4 start-4 flex items-center gap-2 text-on-scrim font-label-sm text-label-sm bg-scrim/40 backdrop-blur-md px-3 py-1.5 rounded-lg">
                <Icon icon={CalendarDays} size={16} className="text-tertiary-fixed-dim" />
                <span>
                  {formatCairoDate(event.startAt)} -{" "}
                  {formatCairoDate(event.endAt)}
                </span>
              </div>
            </div>
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <span className="inline-flex items-center gap-1.5 text-primary text-xs font-semibold bg-surface-subtle px-3 py-1.5 rounded-lg border border-border-default">
                  <Icon icon={Landmark} size={17} />
                  <span>{event.faculty?.name}</span>
                </span>
              </div>

              <p className="text-base sm:text-lg text-text-secondary leading-relaxed mb-6 max-w-3xl">
                {event.summary}
              </p>

              {/* Metadata Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-border-subtle mb-6">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 shrink-0 rounded-lg bg-surface-subtle border border-border-default flex items-center justify-center text-primary shrink-0">
                    <Icon icon={CalendarDays} size={20} />
                  </div>
                  <div>
                    <span className="font-label-sm text-xs text-text-secondary block">
                      التاريخ
                    </span>
                    <span className="font-headline-sm text-sm text-on-surface font-bold block">
                      {formatCairoDate(event.startAt)} -{" "}
                      {formatCairoDate(event.endAt)}
                    </span>
                    <span className="font-body-sm text-xs text-text-secondary block mt-0.5">
                      {calculateEventDuration(event.startAt, event.endAt)}
                    </span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 shrink-0 rounded-lg bg-surface-subtle border border-border-default flex items-center justify-center text-primary shrink-0">
                    <Icon icon={event.format === "IN_PERSON" ? MapPin : Video} size={20} />
                  </div>
                  <div>
                    <span className="font-label-sm text-xs text-text-secondary block">
                      {event.format === "IN_PERSON"
                        ? "المكان"
                        : "رابط الاجتماع"}
                    </span>
                    <span className="font-headline-sm text-sm text-on-surface font-bold block truncate max-w-xs">
                      {event.format === "IN_PERSON"
                        ? event.venue || "—"
                        : event.onlineUrl || "—"}
                    </span>
                  </div>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                {event.registrationUrl && (
                  <a
                    href={event.registrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-primary-container hover:bg-brand-primary-hover text-on-primary text-sm font-semibold shadow-sm [-webkit-tap-highlight-color:transparent] transition-[background-color,transform] duration-150 ease-out active:scale-96"
                  >
                    <Icon icon={CalendarCheck} size={20} />
                    <span>التسجيل في الفعالية</span>
                  </a>
                )}
                {event.onlineUrl && event.format === "ONLINE" && (
                  <a
                    href={event.onlineUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-surface-subtle border border-border-default text-text-secondary hover:bg-primary/10 hover:text-primary hover:border-primary/50 text-sm font-medium transition-colors duration-150"
                  >
                    <Icon icon={Video} size={20} />
                    <span>انضم للاجتماع</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Full Description */}
          <div className="bg-surface-card rounded-2xl border border-border-default p-6 sm:p-8 shadow-sm">
            <h2 className="text-headline-sm sm:text-headline-md font-bold text-on-surface mb-6 text-balance">
              الوصف الكامل
            </h2>
            <div className="prose-ar max-w-none text-text-secondary leading-relaxed whitespace-pre-wrap">
              {event.description}
            </div>
          </div>

          {/* Meta Info */}
          <div className="mt-8 bg-surface-card rounded-2xl border border-border-default p-6 sm:p-8 shadow-sm">
            <h3 className="text-lg sm:text-headline-sm font-bold text-on-surface mb-4">
              معلومات إضافية
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-surface-subtle rounded-lg p-4">
                <span className="font-label-sm text-xs text-text-secondary block mb-1">
                  المنظم
                </span>
                <span className="font-body-md font-medium text-on-surface">
                  {event.organizer || "—"}
                </span>
              </div>
              <div className="bg-surface-subtle rounded-lg p-4">
                <span className="font-label-sm text-xs text-text-secondary block mb-1">
                  الفئة
                </span>
                <span className="font-body-md font-medium text-on-surface">
                  {event.category?.name || "—"}
                </span>
              </div>
              <div className="bg-surface-subtle rounded-lg p-4">
                <span className="font-label-sm text-xs text-text-secondary block mb-1">
                  الكلية
                </span>
                <span className="font-body-md font-medium text-on-surface">
                  {event.faculty?.name || "—"}
                </span>
              </div>
              <div className="bg-surface-subtle rounded-lg p-4">
                <span className="font-label-sm text-xs text-text-secondary block mb-1">
                  رابط التسجيل
                </span>
                <span className="font-body-md font-medium text-on-surface truncate">
                  {event.registrationUrl || "—"}
                </span>
              </div>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4">
            {(event.status === "DRAFT" || event.status === "REJECTED") && (
              <Link
                href={`/admin/events/${event.id}/edit`}
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-primary-container hover:bg-brand-primary-hover text-on-primary text-sm font-semibold shadow-sm [-webkit-tap-highlight-color:transparent] transition-[background-color,transform] duration-150 ease-out active:scale-96"
              >
                <Icon icon={Pencil} size={20} />
                <span>تعديل الفعالية</span>
              </Link>
            )}
            {event.status === "PUBLISHED" ? (
              <Link
                href={`/events/${event.slug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-surface-subtle border border-border-default text-text-secondary hover:bg-primary/10 hover:text-primary hover:border-primary/50 text-sm font-medium transition-colors duration-150"
              >
                <Icon icon={ExternalLink} size={20} />
                <span>عرض في الموقع العام</span>
              </Link>
            ) : (
              <p className="flex-1 self-center text-sm text-text-secondary">
                لن تظهر للطلاب قبل النشر
              </p>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
