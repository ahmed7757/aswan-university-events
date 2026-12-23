"use client";

import Link from "next/link";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <html lang="ar" dir="rtl">
      <body style={{ margin: 0, fontFamily: "system-ui, sans-serif", backgroundColor: "#F7F3E8", color: "#173D32" }}>
        <main style={{ display: "flex", minHeight: "100vh", alignItems: "center", justifyContent: "center", padding: "0 24px", textAlign: "center" }}>
          <div>
            <h1 style={{ fontSize: 30, fontWeight: 700 }}>تعذر تحميل الصفحة</h1>
            <p style={{ marginTop: 12 }}>حدث خطأ مؤقت. يمكنك المحاولة مرة أخرى أو العودة إلى الصفحة الرئيسية.</p>
            <div style={{ marginTop: 24, display: "flex", justifyContent: "center", gap: 12 }}>
              <button type="button" onClick={() => reset()} style={{ border: 0, borderRadius: 8, backgroundColor: "#087A55", color: "#ffffff", padding: "12px 20px", fontWeight: 600, cursor: "pointer" }}>
                المحاولة مرة أخرى
              </button>
              <Link href="/" style={{ border: "1px solid #A8BFA2", borderRadius: 8, color: "#173D32", padding: "12px 20px", fontWeight: 600, textDecoration: "none" }}>
                الرئيسية
              </Link>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
