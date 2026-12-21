import PublicChrome from "@/features/public/ui/PublicChrome";
import { EventsListingSkeleton } from "@/features/loading/ui/skeletons";

export default function Loading() {
  return (
    <PublicChrome active="events" role={null}>
      <EventsListingSkeleton />
    </PublicChrome>
  );
}
