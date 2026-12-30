import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { formatCairoDateRange } from "@/lib/dates";
import { ButtonLink } from "@/features/ui/Button";

export interface EventDetailEvent {
  title: string;
  summary?: string | null;
  description: string;
  coverImageUrl: string;
  startAt: Date | string;
  endAt: Date | string;
  format: string;
  venue?: string | null;
  onlineUrl?: string | null;
  organizer?: string | null;
  beneficiaries?: number | null;
  registrationUrl?: string | null;
  faculty: { name: string; slug: string };
  category: { name: string };
  field: { name: string };
}

/**
 * The one event-detail article (P2-12): the public page and the admin
 * preview render this exact component, so the preview previews the public
 * page — title inside the card, same chips, same metadata (date/venue/
 * organizer/beneficiaries), same description and CTAs. Admin-only extras
 * (status, actions, extra info) render outside it via `children` below
 * or siblings. No date overlay on the cover, no filled meta tiles.
 */
export function EventDetail({
  event,
  facultyHref,
  coverBadge,
  children,
}: {
  event: EventDetailEvent;
  /** Public page links the faculty chip; preview passes null for a span. */
  facultyHref?: string | null;
  /** Admin status badge over the cover (admin extra, not public content). */
  coverBadge?: ReactNode;
  children?: ReactNode;
}) {
  const dateRange = formatCairoDateRange(event.startAt, event.endAt);
  const chipClass =
    "inline-flex min-h-11 items-center rounded-lg bg-surface-subtle px-3 py-1.5 text-primary";
  return (
    <article className="overflow-hidden rounded-2xl border border-border-default bg-surface-card">
      <div className="relative aspect-video w-full overflow-hidden">
        <Image
          src={event.coverImageUrl}
          alt=""
          fill
          priority
          sizes="(min-width: 1024px) 960px, (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)"
          className="object-cover"
        />
        {coverBadge}
      </div>
      <div className="p-6 sm:p-8">
        <div className="mb-4 flex flex-wrap gap-2 text-sm">
          {facultyHref ? (
            <Link href={facultyHref} className={`${chipClass} hover:underline`}>
              {event.faculty.name}
            </Link>
          ) : (
            <span className={chipClass}>{event.faculty.name}</span>
          )}
          <span className="inline-flex min-h-11 items-center rounded-lg border border-border-default bg-surface-card px-3 py-1.5 text-text-secondary">
            {event.category.name}
          </span>
          <span className="inline-flex min-h-11 items-center rounded-lg border border-border-default bg-surface-card px-3 py-1.5 text-text-secondary">
            {event.field.name}
          </span>
        </div>
        <h1 className="mb-4 text-headline-lg font-bold text-on-surface text-balance">
          {event.title}
        </h1>
        {event.summary && (
          <p className="mb-6 text-lg text-text-secondary">{event.summary}</p>
        )}

        <div className="mb-6 grid grid-cols-1 gap-4 border-y border-border-subtle py-5 sm:grid-cols-2">
          <div>
            <span className="block text-xs text-text-secondary">
              التاريخ والوقت
            </span>
            <span className="font-semibold">{dateRange}</span>
          </div>
          {event.venue && (
            <div className="min-w-0">
              <span className="block text-xs text-text-secondary">المكان</span>
              <span className="block break-words font-semibold">
                {event.venue}
              </span>
            </div>
          )}
          {event.organizer && (
            <div className="min-w-0">
              <span className="block text-xs text-text-secondary">المنظم</span>
              <span className="block break-words font-semibold">
                {event.organizer}
              </span>
            </div>
          )}
          {event.beneficiaries != null && (
            <div>
              <span className="block text-xs text-text-secondary">
                المستفيدون
              </span>
              <span className="font-semibold">{event.beneficiaries}</span>
            </div>
          )}
        </div>

        <div className="mb-6 max-w-prose whitespace-pre-wrap text-body-md leading-relaxed text-text-secondary">
          {event.description}
        </div>

        {(event.registrationUrl ||
          (event.onlineUrl && event.format === "ONLINE")) && (
          <div className="flex flex-wrap gap-3">
            {event.registrationUrl && (
              <ButtonLink
                href={event.registrationUrl}
                target="_blank"
                rel="noopener noreferrer"
                size="lg"
              >
                التسجيل في الفعالية<span className="sr-only"> (يفتح في نافذة جديدة)</span>
              </ButtonLink>
            )}
            {event.onlineUrl && event.format === "ONLINE" && (
              <ButtonLink
                href={event.onlineUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="secondary"
                size="lg"
                className="text-text-secondary hover:border-primary hover:text-primary"
              >
                الانضمام للاجتماع<span className="sr-only"> (يفتح في نافذة جديدة)</span>
              </ButtonLink>
            )}
          </div>
        )}
        {children}
      </div>
    </article>
  );
}
