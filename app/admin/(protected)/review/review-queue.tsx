"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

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

  const decide = async (event: ReviewEvent, decision: "approve" | "reject") => {
    const action = decision === "approve" ? "اعتماد" : "رفض";
    if (!window.confirm(`هل تريد ${action} الفعالية "${event.title}"؟`)) return;

    let reviewNote: string | undefined;
    if (decision === "approve") {
      reviewNote =
        window.prompt("ملاحظة الاعتماد (اختياري):")?.trim() || undefined;
    } else {
      reviewNote = window.prompt("سبب الرفض (مطلوب):")?.trim() || undefined;
      if (!reviewNote) {
        setError("يجب إدخال سبب غير فارغ للرفض.");
        return;
      }
    }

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
    }
  };

  return (
    <main dir="rtl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">المراجعة</h1>
        <p className="mt-2 text-text-secondary">
          الفعاليات المرسلة للمراجعة عبر الكليات
        </p>
      </div>

      {error && (
        <p
          className="mb-4 rounded-lg bg-error-container/10 p-3 text-error"
          role="alert"
        >
          {error}
        </p>
      )}

      <section className="overflow-hidden rounded-2xl border border-border-default bg-white shadow-sm">
        {events.length === 0 ? (
          <div className="p-12 text-center text-text-secondary">
            لا توجد فعاليات قيد المراجعة
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-right">
              <thead className="border-b border-border-default text-sm text-text-secondary">
                <tr>
                  <th className="p-4">العنوان</th>
                  <th className="p-4">الكلية</th>
                  <th className="p-4">الفئة</th>
                  <th className="p-4">وقت الإرسال</th>
                  <th className="p-4">الإجراءات</th>
                </tr>
              </thead>
              <tbody>
                {events.map((event) => (
                  <tr
                    key={event.id}
                    className="border-b border-border-default last:border-0"
                  >
                    <td className="p-4 font-medium">{event.title}</td>
                    <td className="p-4">{event.faculty.name}</td>
                    <td className="p-4">{event.category.name}</td>
                    <td className="p-4 text-sm text-text-secondary">
                      {event.submittedAt
                        ? new Date(event.submittedAt).toLocaleString("ar-EG")
                        : "—"}
                    </td>
                    <td className="p-4">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={pendingId !== null}
                          onClick={() => void decide(event, "approve")}
                          className="rounded-lg bg-state-success px-3 py-1.5 text-sm text-white disabled:opacity-60"
                        >
                          {pendingId === event.id
                            ? "جارٍ التنفيذ..."
                            : "اعتماد"}
                        </button>
                        <button
                          type="button"
                          disabled={pendingId !== null}
                          onClick={() => void decide(event, "reject")}
                          className="rounded-lg border border-error px-3 py-1.5 text-sm text-error disabled:opacity-60"
                        >
                          رفض
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {totalCount > events.length && (
        <p className="mt-4 text-sm text-text-secondary">
          عرض {events.length} من أصل {totalCount} فعالية قيد المراجعة
        </p>
      )}
    </main>
  );
}
