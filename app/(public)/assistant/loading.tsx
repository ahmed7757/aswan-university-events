import { Skeleton } from "@/features/loading/ui/skeletons";

export default function Loading() {
  return (
    <main dir="rtl" aria-busy="true" className="mx-auto w-full max-w-5xl page-gutter py-section">
      <span role="status" className="sr-only">جارٍ تحميل المساعد الذكي…</span>
      <div aria-hidden="true" className="space-y-6">
        <div className="space-y-3">
          <Skeleton className="h-9 w-64 max-w-[80vw] rounded-lg" />
          <Skeleton className="h-4 w-96 max-w-full rounded" />
        </div>
        <div className="space-y-4 rounded-2xl border border-border-default bg-surface-card p-6 shadow-sm">
          <Skeleton className="h-16 w-3/4 rounded-xl" />
          <Skeleton className="mr-auto h-16 w-2/3 rounded-xl" />
          <Skeleton className="h-12 w-full rounded-lg" />
        </div>
      </div>
    </main>
  );
}
