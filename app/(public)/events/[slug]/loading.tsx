import { EventDetailSkeleton } from "@/features/loading/ui/skeletons";

export default function Loading() {
  return (
    <main dir="rtl" className="min-h-screen bg-surface-page py-8">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <EventDetailSkeleton />
      </div>
    </main>
  );
}
