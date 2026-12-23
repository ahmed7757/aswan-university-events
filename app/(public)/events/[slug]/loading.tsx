import { EventDetailSkeleton } from "@/features/loading/ui/skeletons";

export default function Loading() {
  return (
    <main dir="rtl" className="min-h-screen bg-surface-page py-section">
      <div className="mx-auto max-w-5xl page-gutter">
        <EventDetailSkeleton />
      </div>
    </main>
  );
}
