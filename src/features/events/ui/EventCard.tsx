import Image from "next/image";
import Link from "next/link";
import { formatCairoDate } from "@/lib/dates";
import { cn } from "@/lib/utils";

export interface EventCardEvent {
  id: string;
  slug: string;
  title: string;
  summary?: string | null;
  coverImageUrl: string;
  startAt: Date | string;
  faculty?: { name: string } | null;
}

/**
 * The one event card (P2-14), replacing the home / listing / related
 * copies. Surface differences are props, not forks: summary (listing),
 * date line (home + listing), "عرض التفاصيل" (home), body padding
 * (related p-4, others p-5), image zoom (listing). Everywhere: fixed
 * aspect-video cover, full-height flex column, summary clamped to two
 * lines, faculty line pinned with mt-auto (M9).
 */
export function EventCard({
  event,
  showSummary = false,
  showDate = true,
  showDetailsLink = false,
  compact = false,
  zoomCover = false,
  headingLevel = 3,
  sizes = "(min-width: 1024px) 403px, (min-width: 768px) 48vw, 100vw",
}: {
  event: EventCardEvent;
  showSummary?: boolean;
  showDate?: boolean;
  showDetailsLink?: boolean;
  compact?: boolean;
  zoomCover?: boolean;
  headingLevel?: 2 | 3;
  sizes?: string;
}) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <Link
      href={`/events/${event.slug}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-border-default bg-surface-card transition-[border-color,box-shadow] duration-200 ease-out hover:border-primary/40 hover:shadow-md"
    >
      <Image
        src={event.coverImageUrl}
        alt=""
        width={400}
        height={225}
        sizes={sizes}
        className={cn(
          "aspect-video w-full object-cover",
          zoomCover &&
            "transition-transform duration-300 ease-out group-hover:scale-105",
        )}
      />
      <div className={cn("flex flex-1 flex-col", compact ? "p-4" : "p-5")}>
        <Heading className="mb-2 line-clamp-2 font-bold text-on-surface group-hover:text-primary">
          {event.title}
        </Heading>
        {showSummary && event.summary && (
          <p className="line-clamp-2 text-pretty text-sm text-text-secondary">
            {event.summary}
          </p>
        )}
        <p className="mt-auto flex items-center justify-between gap-3 pt-3 text-sm text-text-secondary">
          <span>{event.faculty?.name || "كلية"}</span>
          {showDate && (
            <span className="shrink-0 tabular-nums">
              {formatCairoDate(event.startAt)}
            </span>
          )}
        </p>
        {showDetailsLink && (
          <span className="mt-4 inline-block text-sm font-semibold text-primary">
            عرض التفاصيل
          </span>
        )}
      </div>
    </Link>
  );
}
