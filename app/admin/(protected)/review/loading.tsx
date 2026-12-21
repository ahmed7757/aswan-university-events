import { AdminTablePageSkeleton } from "@/features/loading/ui/skeletons";

export default function Loading() {
  return (
    <AdminTablePageSkeleton
      columns={["العنوان", "الكلية", "الفئة", "وقت الإرسال", "الإجراءات"]}
    />
  );
}
