import { requireActor } from "@/server/auth/actor";
import { prisma } from "@/lib/prisma";
import ReviewQueue from "./review-queue";
import { loadReviewQueue } from "@/server/events/query";



export default async function ReviewPage() {
  let totalCount = 0;
  let events: Array<{
    id: string;
    title: string;
    submittedAt: Date | null;
    faculty: { name: string };
    category: { name: string };
  }> = [];
  let loadError = false;
  let forbidden = false;

  try {
    await requireActor(["SECTOR_OFFICER"]);

    ({ totalCount, events } = await loadReviewQueue(prisma));
  } catch (error) {
    forbidden =
      error instanceof Error && (error as { status?: number }).status === 403;
    if (!forbidden) {
      loadError = true;
    }
  }

  if (forbidden) {
    return (
      <div dir="rtl" className="rounded-2xl border border-border-default bg-surface-card p-8 text-center">
        <p className="text-on-surface">هذه الصفحة متاحة لمسؤول القطاع فقط.</p>
        <a href="/admin/events" className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-primary-container px-4 py-2 font-semibold text-on-primary">العودة إلى الفعاليات</a>
      </div>
    );
  }

  if (loadError) {
    return (
      <div
        dir="rtl"
        role="alert"
        className="rounded-2xl border border-error/20 bg-error-container/10 p-8 text-error"
      >
        تعذر تحميل قائمة المراجعة. يرجى المحاولة مرة أخرى.
      </div>
    );
  }

  return (
    <ReviewQueue
      events={events.map((event) => ({
        ...event,
        submittedAt: event.submittedAt?.toISOString() ?? null,
      }))}
      totalCount={totalCount}
    />
  );
}
