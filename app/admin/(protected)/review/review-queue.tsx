"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { PageHeading } from "@/features/admin/ui/PageHeading";
import Link from "next/link";
import { ClipboardCheck } from "lucide-react";
import { EmptyState, Spinner } from "@/features/ui/EmptyState";
import { AdminCardRow } from "@/features/admin/ui/AdminCardRow";
import { ConfirmDialog } from "@/features/admin/ui/ConfirmDialog";

type ReviewEvent = {
  id: string;
  title: string;
  submittedAt: string | null;
  faculty: { name: string };
  category: { name: string };
};

export default function ReviewQueue({
  events,
  totalCount,
}: {
  events: ReviewEvent[];
  totalCount: number;
}) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [decisionTarget, setDecisionTarget] = useState<{
    event: ReviewEvent;
    decision: "approve" | "reject";
  } | null>(null);

  const decide = async (
    event: ReviewEvent,
    decision: "approve" | "reject",
    reviewNote: string | undefined,
  ) => {

    setPendingId(event.id);
    setError(null);
    try {
      const response = await fetch(
        `/api/admin/events/${event.id}/${decision}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(reviewNote ? { reviewNote } : {}),
        },
      );
      const payload = await response.json().catch(() => null);
      if (!response.ok) {
        if (response.status === 409) {
          setError("لم تعد هذه الفعالية قيد المراجعة، وتم تحديث القائمة.");
          router.refresh();
          return;
        }
        throw new Error(payload?.error?.message || "تعذر تنفيذ القرار");
      }
      router.refresh();
    } catch (decisionError) {
      setError(
        decisionError instanceof Error
          ? decisionError.message
          : "تعذر تنفيذ القرار",
      );
    } finally {
      setPendingId(null);
      setDecisionTarget(null);
    }
  };

  const renderActions = (event: ReviewEvent) => (
    <div className="flex flex-wrap gap-2">
      <Link
        href={`/admin/events/${event.id}/preview`}
        aria-label={`معاينة الفعالية ${event.title}`}
        className="inline-flex min-h-11 items-center rounded-lg border border-border-default px-3 py-1.5 text-sm font-medium text-text-secondary hover:bg-surface-subtle"
      >
        معاينة
      </Link>
      <button
        type="button"
        disabled={pendingId !== null}
        aria-label={`اعتماد الفعالية ${event.title}`}
        onClick={() => setDecisionTarget({ event, decision: "approve" })}
        className="inline-flex min-h-11 items-center rounded-lg bg-primary-container px-3 py-1.5 text-sm text-on-primary hover:bg-brand-primary-hover disabled:opacity-60"
      >
        {pendingId === event.id
          ? <span className="inline-flex items-center gap-2"><Spinner />جارٍ التنفيذ...</span>
          : "اعتماد"}
      </button>
      <button
        type="button"
        disabled={pendingId !== null}
        aria-label={`رفض الفعالية ${event.title}`}
        onClick={() => setDecisionTarget({ event, decision: "reject" })}
        className="inline-flex min-h-11 items-center rounded-lg border border-error px-3 py-1.5 text-sm text-error disabled:opacity-60"
      >
        رفض
      </button>
    </div>
  );

  const submittedLabel = (event: ReviewEvent) =>
    event.submittedAt ? new Date(event.submittedAt).toLocaleString("ar-EG") : "—";

  return (
    <div dir="rtl">
      <PageHeading title="المراجعة" description="الفعاليات المرسلة للمراجعة عبر الكليات" />

      {error && (
        <p
          className="mb-4 rounded-lg bg-error-container/10 p-3 text-error"
          role="alert"
        >
          {error}
        </p>
      )}

      <section className="overflow-hidden rounded-2xl border border-border-default bg-surface-card">
        {events.length === 0 ? (
<EmptyState icon={ClipboardCheck} message="لا توجد فعاليات قيد المراجعة" action={<Link href="/admin/events" className="inline-flex min-h-11 items-center rounded-lg border border-border-default px-4 py-2 text-sm font-semibold text-primary">عرض كل الفعاليات</Link>} />
        ) : (
          <>
          <ul className="divide-y divide-border-default md:hidden">
            {events.map((event) => (
              <AdminCardRow
                key={event.id}
                title={event.title}
                meta={`${event.faculty.name} · ${event.category.name}`}
                badge={<span className="status-badge status-badge--pending">قيد المراجعة</span>}
                extra={<span className="text-xs tabular-nums text-text-secondary">{submittedLabel(event)}</span>}
                actions={renderActions(event)}
              />
            ))}
          </ul>
          <div className="hidden overflow-x-auto md:block">
            <table className="min-w-full text-start">
              <caption className="sr-only">الفعاليات قيد المراجعة</caption>
              <thead className="border-b border-border-default text-sm text-text-secondary">
                <tr>
                  <th scope="col" className="p-4">العنوان</th>
                  <th scope="col" className="p-4">الكلية</th>
                  <th scope="col" className="p-4">الفئة</th>
                  <th scope="col" className="p-4">وقت الإرسال</th>
                  <th scope="col" className="p-4">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr
                    key={event.id}
                    className="border-b border-border-default last:border-0"
                  >
                    <td className="p-4 font-medium"><span className="break-words">{event.title}</span></td>
                    <td className="p-4">{event.faculty.name}</td>
                    <td className="p-4">{event.category.name}</td>
                    <td className="p-4 text-sm tabular-nums text-text-secondary">
                      {submittedLabel(event)}
                    </td>
                    <td className="p-4">{renderActions(event)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </section>

      {decisionTarget && (
        <ConfirmDialog
          title={
            decisionTarget.decision === "approve"
              ? "اعتماد الفعالية"
              : "رفض الفعالية"
          }
          description={`هل تريد ${
            decisionTarget.decision === "approve" ? "اعتماد" : "رفض"
          } الفعالية "${decisionTarget.event.title}"؟`}
          confirmLabel={
            decisionTarget.decision === "approve" ? "اعتماد" : "رفض"
          }
          tone={decisionTarget.decision === "reject" ? "danger" : "primary"}
          reason={
            decisionTarget.decision === "approve"
              ? { label: "ملاحظة الاعتماد (اختياري)" }
              : { label: "سبب الرفض", required: true }
          }
          pending={pendingId !== null}
          onClose={() => setDecisionTarget(null)}
          onConfirm={(reviewNote) =>
            void decide(
              decisionTarget.event,
              decisionTarget.decision,
              reviewNote,
            )
          }
        />
      )}

      {totalCount > events.length && (
        <p className="mt-4 text-sm text-text-secondary">
          عرض {events.length} من أصل {totalCount} فعالية قيد المراجعة
        </p>
      )}
    </div>
  );
}
