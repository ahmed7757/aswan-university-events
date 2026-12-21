import PublicChrome from "@/features/public/ui/PublicChrome";
import { FacultiesSkeleton } from "@/features/loading/ui/skeletons";

export default function Loading() {
  return (
    <PublicChrome active="faculties" role={null}>
      <FacultiesSkeleton />
    </PublicChrome>
  );
}
