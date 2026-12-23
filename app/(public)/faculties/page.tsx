import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { loadCachedFacultyDirectory } from "@/server/events/query";
import {
  facultyEventsHref,
  facultyIcon,
  matchesFacultySearch,
  orderFaculties,
  publishedCountForFaculty,
} from "@/features/faculties/presentation";
import Icon from '@/features/ui/Icon'
import { logger } from '@/lib/logger'
import { FacultiesSkeleton } from "@/features/loading/ui/skeletons";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "الكليات",
  description: "دليل كليات جامعة أسوان وفعالياتها المنشورة.",
  alternates: { canonical: "/faculties" },
};


export default function FacultiesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  return (
    <Suspense fallback={<FacultiesSkeleton />}>
      <FacultiesContent searchParams={searchParams} />
    </Suspense>
  );
}

async function FacultiesContent({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  await connection();
  // Cached directory first: it prerenders into the static shell and does
  // not depend on the search query, which only filters it afterwards.
  let data: Awaited<ReturnType<typeof loadCachedFacultyDirectory>> | null = null;
  try {
    data = await loadCachedFacultyDirectory();
  } catch (error) {
    logger.error("public-faculties", "Failed to load faculty directory", error);
    // Render the fallback below when loading fails.
  }

  const rawQuery = (await searchParams).q;
  const query = (Array.isArray(rawQuery) ? rawQuery[0] : rawQuery || "")
    .trim()
    .slice(0, 100);

  if (!data) {
    return (
      <main dir="rtl" className="p-8 text-center text-error" role="alert">
        <p>تعذر تحميل دليل الكليات. يرجى المحاولة مرة أخرى.</p>
        <Link href="/" className="mt-3 inline-flex min-h-11 items-center px-2 text-primary underline">العودة إلى الرئيسية</Link>
      </main>
    );
  }

  const [faculties, publishedCounts] = data;
  const visibleFaculties = orderFaculties(faculties).filter(
    (faculty) => !query || matchesFacultySearch(faculty.name, query),
  );

  return (
    <main dir="rtl" className="min-h-screen bg-surface-page">
        <section data-surface="dark" className="bg-brand-deep-teal py-section">
          <div className="mx-auto max-w-container-page page-gutter">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h1 className="text-headline-lg font-bold text-on-primary text-balance">كليات الجامعة</h1>
                <p className="mt-2 text-on-primary/80">
                استكشف الفعاليات المنشورة حسب الكلية
              </p>
            </div>
              <Link href="/events" className="inline-flex min-h-11 items-center px-2 text-on-primary hover:underline">
                العودة إلى الفعاليات
              </Link>
            </div>
          </div>
        </section>
        <div className="mx-auto max-w-container-page page-gutter py-section">
          <form method="get" className="mb-8 flex gap-2">
            <label htmlFor="faculties-search" className="sr-only">ابحث باسم الكلية</label>
            <input
              id="faculties-search"
              name="q"
              defaultValue={query}
              placeholder="ابحث باسم الكلية"
              className="h-11 min-w-0 flex-1 rounded-lg border border-border-default bg-surface-card px-4"
            />
            <button
              type="submit"
              className="min-h-11 shrink-0 rounded-lg bg-primary-container px-5 font-semibold text-on-primary"
            >
              بحث
            </button>
          </form>
          {visibleFaculties.length === 0 ? (
            <div className="rounded-xl border border-border-default bg-surface-card p-12 text-center text-text-secondary">
              <p>لم نعثر على كلية بهذا الاسم.</p>
              <Link href="/faculties" className="mt-3 inline-block text-primary underline">
                عرض جميع الكليات
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {visibleFaculties.map((faculty) => (
                <Link
                  key={faculty.slug}
                  href={facultyEventsHref(faculty.slug)}
                  className="group flex items-start gap-3 rounded-xl border border-border-default bg-surface-card px-6 py-5 transition hover:border-primary/40 hover:shadow-md"
                >
                  <div className="min-w-0 flex-1">
                    <h2 className="text-lg font-bold text-on-surface group-hover:text-primary text-balance">
                      {faculty.name}
                    </h2>
                    <p className="mt-2 text-sm text-text-secondary">
                      {publishedCountForFaculty(faculty.id, publishedCounts)}{" "}
                      فعالية منشورة
                    </p>
                  </div>
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center text-primary"><Icon icon={facultyIcon(faculty.slug)} size={36} /></span>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
  );
}
