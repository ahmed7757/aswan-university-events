"use client";

import { buttonClassName } from "@/features/ui/Button";
import Link from "next/link";
import PublicChrome from "@/features/public/ui/PublicChrome";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <PublicChrome active="home" role={null}><main dir="rtl" className="flex min-h-screen items-center justify-center bg-surface-page px-6 text-center">
      <div>
        <h1 className="text-headline-lg font-bold text-on-surface text-balance">تعذر تحميل الصفحة</h1>
        <p className="mt-3 text-text-secondary">حدث خطأ مؤقت. يمكنك المحاولة مرة أخرى أو العودة إلى الصفحة الرئيسية.</p>
        <div className="mt-6 flex justify-center gap-3">
          <button type="button" onClick={() => reset()} className={buttonClassName({ size: "lg" })}>
            المحاولة مرة أخرى
          </button>
          <Link href="/" className="rounded-lg border border-border-default px-5 py-3 font-semibold text-on-surface">
            الرئيسية
          </Link>
        </div>
      </div>
    </main></PublicChrome>
  );
}
