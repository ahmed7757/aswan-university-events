import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aswan University Events",
  description: "A clean Next.js foundation for the Aswan University Events platform.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl">
      <body className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-cyan-50">
        {children}
      </body>
    </html>
  );
}
