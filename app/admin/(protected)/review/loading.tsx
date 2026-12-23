import { AdminTablePageSkeleton } from "@/features/loading/ui/skeletons";

export default function Loading() {
  return (
    <AdminTablePageSkeleton
      thumbnail={false}
      columns={["العنوان", "الكلية", "الفئة", "وقت الإرسال", "الإجراءات"]}
    />
  );
}
