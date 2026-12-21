import PublicChrome from "@/features/public/ui/PublicChrome";
import { HomePageSkeleton } from "@/features/loading/ui/skeletons";

export default function Loading() {
  return (
    <PublicChrome active="home" role={null}>
      <HomePageSkeleton />
    </PublicChrome>
  );
}
