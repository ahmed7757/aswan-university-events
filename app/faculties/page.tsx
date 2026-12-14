import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  facultyEventsHref,
  facultyIcon,
  matchesFacultySearch,
  orderFaculties,
  publishedCountForFaculty,
  type PublishedFacultyCount,
} from "@/features/faculties/presentation";
import PublicChrome from "@/features/public/ui/PublicChrome";
import { getActor } from "@/server/auth/actor";

export const dynamic = "force-dynamic";

async function getFacultyData() {
  return prisma.$transaction(async (transaction) => {
    const faculties = await transaction.faculty.findMany({
      select: { id: true, name: true, slug: true },
    });
    const publishedCounts = (await transaction.event.groupBy({
      by: ["facultyId"],
      where: { status: "PUBLISHED" },
      orderBy: { facultyId: "asc" },
      _count: { facultyId: true },
    })) as unknown as PublishedFacultyCount[];
    return [faculties, publishedCounts] as const;
  });
}

export default async function FacultiesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const actor = await getActor();
  const rawQuery = (await searchParams).q;
  const query = (Array.isArray(rawQuery) ? rawQuery[0] : rawQuery || "")
    .trim()
    .slice(0, 100);

  let data: Awaited<ReturnType<typeof getFacultyData>> | null = null;
  try {
    data = await getFacultyData();
  } catch (error) {
    console.error("Failed to load faculty directory:", error instanceof Error ? error.name : "Unknown error");
    // Render the fallback below when loading fails.
  }

  if (!data) {
    return (
      <PublicChrome active="faculties" role={actor?.role || null}>
        <main dir="rtl" className="p-8 text-center text-error">
          تعذر تحميل دليل الكليات. يرجى المحاولة مرة أخرى.
        </main>
      </PublicChrome>
    );
  }

  const [faculties, publishedCounts] = data;
  const visibleFaculties = orderFaculties(faculties).filter(
    (faculty) => !query || matchesFacultySearch(faculty.name, query),
  );

  return (
    <PublicChrome active="faculties" role={actor?.role || null}>
      <main dir="rtl" className="min-h-screen bg-surface-page py-10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-3xl font-bold text-on-surface">كليات الجامعة</h1>
              <p className="mt-2 text-text-secondary">
                استكشف الفعاليات المنشورة حسب الكلية
              </p>
            </div>
            <Link href="/events" className="text-primary hover:underline">
              العودة إلى الفعاليات
            </Link>
          </div>
          <form method="get" className="mb-8 flex gap-2">
            <input
              name="q"
              defaultValue={query}
              placeholder="ابحث باسم الكلية"
              className="h-11 min-w-0 flex-1 rounded-lg border border-border-default bg-white px-4"
            />
            <button
              type="submit"
              className="rounded-lg bg-primary-container px-5 font-semibold text-white"
            >
              بحث
            </button>
          </form>
          {visibleFaculties.length === 0 ? (
            <div className="rounded-xl border border-border-default bg-white p-12 text-center text-text-secondary">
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
                  className="group rounded-2xl border border-border-default bg-white p-6 shadow-sm transition hover:border-primary/40 hover:shadow-lg"
                >
                  <span className="material-symbols-outlined mb-5 text-4xl text-primary">
                    {facultyIcon(faculty.slug)}
                  </span>
                  <h2 className="text-lg font-bold text-on-surface group-hover:text-primary">
                    {faculty.name}
                  </h2>
                  <p className="mt-2 text-sm text-text-secondary">
                    {publishedCountForFaculty(faculty.id, publishedCounts)}{" "}
                    فعالية منشورة
                  </p>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </PublicChrome>
  );
}
