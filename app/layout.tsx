import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Cairo, IBM_Plex_Sans_Arabic } from "next/font/google";

const plexArabic = IBM_Plex_Sans_Arabic({
  // Not a variable font in next/font; trimmed to the weights the code uses.
  weight: ["400", "500", "600", "700"],
  subsets: ["arabic", "latin"],
  display: "swap",
  variable: "--font-plex-arabic",
});

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  display: "swap",
  variable: "--font-cairo",
});
import NavigationProgress from "@/features/loading/ui/NavigationProgress";
import "./globals.css";
import { siteName, siteUrl } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "فعاليات جامعة أسوان",
    template: `%s | ${siteName}`,
  },
  description: "بوابة فعاليات جامعة أسوان - المنصة الرسمية للفعاليات الأكاديمية والطلابية",
  keywords: ["جامعة أسوان", "فعاليات", "مؤتمرات", "ورش عمل", "أنشطة طلابية"],
  authors: [{ name: "Aswan University" }],
  icons: { icon: "/aswan%20header%20logo.png" },
  openGraph: {
    title: "Aswan University Events",
    description: "المنصة الرسمية للفعاليات الأكاديمية والطلابية في جامعة أسوان",
    type: "website",
    locale: "ar_EG",
    siteName,
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#087A55",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ar" dir="rtl" className={`${plexArabic.variable} ${cairo.variable}`}>
      <body className="font-body-md text-body-md min-h-screen bg-surface-page text-on-surface antialiased flex flex-col">
        <Suspense fallback={null}>
          <NavigationProgress />
        </Suspense>
        {/* PageTransition lives inside each shell around the main
            content only, so navigation never remounts the chrome and
            drops menu/focus state (P2-11). */}
        {children}
      </body>
    </html>
  );
}
