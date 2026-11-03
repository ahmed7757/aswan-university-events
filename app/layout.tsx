import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aswan University Events",
  description: "A clean Next.js foundation for the Aswan University Events platform.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl">
      <body className="font-body-md text-body-md min-h-screen bg-surface-page text-on-surface antialiased">
        {children}
      </body>
    </html>
  );
}