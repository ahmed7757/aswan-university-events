import { buttonClassName } from "@/features/ui/Button";
import Link from "next/link";
import PublicChrome from "@/features/public/ui/PublicChrome";

export default function NotFound() {
  return (
    <PublicChrome active="home" role={null}><main dir="rtl" className="flex min-h-screen items-center justify-center bg-surface-page px-6 text-center">
      <div>
        <p className="text-sm font-semibold text-primary">404</p>
        <h1 className="mt-3 text-headline-lg font-bold text-on-surface text-balance">الصفحة غير موجودة</h1>
        <p className="mt-3 text-text-secondary">الرابط الذي فتحته غير متاح أو لم تعد الفعالية منشورة.</p>
        <Link href="/events" className={buttonClassName({ size: "lg", className: "mt-6" })}>
          العودة إلى دليل الفعاليات
        </Link>
      </div>
    </main></PublicChrome>
  );
}
