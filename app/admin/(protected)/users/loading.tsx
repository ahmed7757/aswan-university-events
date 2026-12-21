import { AdminTablePageSkeleton } from "@/features/loading/ui/skeletons";

export default function Loading() {
  return (
    <AdminTablePageSkeleton
      columns={["الاسم", "البريد الإلكتروني", "الدور", "الكلية", "الحالة", "آخر تسجيل دخول"]}
    />
  );
}
