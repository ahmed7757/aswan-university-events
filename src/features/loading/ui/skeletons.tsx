import { cn } from "@/lib/utils";

/**
 * Shared loading skeletons.
 *
 * Every skeleton mirrors the shape of the content it stands in for, so the
 * page does not jump when the real data arrives. The shimmer itself lives in
 * `globals.css` (`.skeleton`) and is disabled for `prefers-reduced-motion`.
 */

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn("skeleton", className)} />;
}

function LoadingStatus({ label = "جارٍ تحميل المحتوى…" }: { label?: string }) {
  return (
    <span role="status" className="sr-only">
      {label}
    </span>
  );
}

/** Heading block used at the top of admin pages (title + description + action). */
export function PageHeadingSkeleton({ action = true }: { action?: boolean }) {
  return (
    <div aria-hidden="true" className="mb-8 flex flex-wrap items-start justify-between gap-4">
      <div className="space-y-3">
        <Skeleton className="h-9 w-48 rounded-lg" />
        <Skeleton className="h-4 w-72 max-w-[70vw] rounded" />
      </div>
      {action && <Skeleton className="h-10 w-36 rounded-lg" />}
    </div>
  );
}

/**
 * Table skeleton that keeps the real column headings visible while rows load,
 * so users can already read the structure of the data.
 */
export function DataTableSkeleton({
  columns,
  rows = 6,
  label = "جارٍ تحميل البيانات…",
}: {
  columns: string[];
  rows?: number;
  label?: string;
}) {
  return (
    <div aria-busy="true">
      <LoadingStatus label={label} />
      <div className="overflow-x-auto">
        <table className="min-w-full table-fixed text-start" aria-hidden="true">
          <thead className="border-b border-border-default text-sm text-text-secondary">
            <tr className="text-start">
              {columns.map((column) => (
                <th key={column} scope="col" className="p-4 text-start font-medium">
                  {column}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }, (_, row) => (
              <tr key={row} className="border-b border-border-default last:border-0">
                {columns.map((column, columnIndex) => (
                  <td key={column} className="p-4">
                    <Skeleton
                      className={cn(
                        "h-4 rounded",
                        columnIndex === 0 && "h-11 w-16 rounded-lg",
                        columnIndex === 1 && "w-4/5",
                        columnIndex > 1 && (row % 2 === 0 ? "w-3/5" : "w-2/5"),
                      )}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export const ADMIN_EVENT_TABLE_COLUMNS = [
  "الصورة",
  "العنوان",
  "الكلية",
  "الفئة",
  "حالة النشر",
  "التوقيت",
  "الإجراءات",
];

export function AdminEventsTableSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <section
      aria-busy="true"
      className="overflow-hidden rounded-2xl border border-border-default bg-surface-card shadow-sm"
    >
      <DataTableSkeleton columns={ADMIN_EVENT_TABLE_COLUMNS} rows={rows} label="جارٍ تحميل الأحداث…" />
    </section>
  );
}

/** Four stat cards + events table, matching the admin dashboard layout. */
export function DashboardSkeleton() {
  return (
    <div dir="rtl" aria-busy="true">
      <LoadingStatus label="جارٍ تحميل لوحة التحكم…" />
      <PageHeadingSkeleton />
      <div aria-hidden="true" className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="rounded-xl border border-border-default bg-surface-card p-6 shadow-sm">
            <div className="flex items-start gap-3">
              <Skeleton className="h-10 w-10 shrink-0 rounded-lg" />
              <div className="flex-1 space-y-3 pt-1">
                <Skeleton className="h-3.5 w-24 rounded" />
                <Skeleton className="h-8 w-14 rounded" />
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-border-default bg-surface-card p-6 shadow-sm">
        <Skeleton className="mb-6 h-10 w-36 rounded-lg" />
        <DataTableSkeleton columns={ADMIN_EVENT_TABLE_COLUMNS} rows={5} label="جارٍ تحميل الأحداث…" />
      </div>
    </div>
  );
}

/** Generic admin page: heading + data table (events, users, review…). */
export function AdminTablePageSkeleton({
  columns = ADMIN_EVENT_TABLE_COLUMNS,
  rows = 6,
}: {
  columns?: string[];
  rows?: number;
}) {
  return (
    <div dir="rtl" aria-busy="true">
      <LoadingStatus />
      <PageHeadingSkeleton />
      <section className="overflow-hidden rounded-2xl border border-border-default bg-surface-card shadow-sm">
        <DataTableSkeleton columns={columns} rows={rows} />
      </section>
    </div>
  );
}

/** Event form skeleton (create / edit). */
export function EventFormSkeleton() {
  return (
    <div dir="rtl" aria-busy="true" className="mx-auto max-w-3xl">
      <LoadingStatus label="جارٍ تحميل نموذج الفعالية…" />
      <PageHeadingSkeleton action={false} />
      <div aria-hidden="true" className="space-y-6 rounded-2xl border border-border-default bg-surface-card p-6 shadow-sm">
        <Skeleton className="aspect-video w-full rounded-xl" />
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="space-y-2">
            <Skeleton className="h-4 w-32 rounded" />
            <Skeleton className={cn("w-full rounded-lg", index === 2 ? "h-28" : "h-10")} />
          </div>
        ))}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Skeleton className="h-10 rounded-lg" />
          <Skeleton className="h-10 rounded-lg" />
        </div>
        <Skeleton className="h-11 w-40 rounded-lg" />
      </div>
    </div>
  );
}

/** Event detail / preview skeleton: cover image, title, meta grid, body. */
export function EventDetailSkeleton() {
  return (
    <div dir="rtl" aria-busy="true">
      <LoadingStatus label="جارٍ تحميل الفعالية…" />
      <div aria-hidden="true" className="mb-6 flex items-center gap-3">
        <Skeleton className="h-4 w-20 rounded" />
        <Skeleton className="h-4 w-48 max-w-[50vw] rounded" />
      </div>
      <article className="overflow-hidden rounded-2xl border border-border-default bg-surface-card shadow-sm">
        <Skeleton className="aspect-video w-full rounded-none" />
        <div aria-hidden="true" className="space-y-5 p-6 sm:p-8">
          <div className="flex gap-2">
            <Skeleton className="h-8 w-28 rounded-lg" />
            <Skeleton className="h-8 w-24 rounded-lg" />
          </div>
          <Skeleton className="h-9 w-2/3 rounded-lg" />
          <Skeleton className="h-5 w-1/2 rounded" />
          <div className="grid grid-cols-1 gap-4 border-y border-border-subtle py-5 sm:grid-cols-2">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="space-y-2">
                <Skeleton className="h-3 w-20 rounded" />
                <Skeleton className="h-5 w-40 max-w-full rounded" />
              </div>
            ))}
          </div>
          <div className="space-y-3">
            <Skeleton className="h-4 w-full rounded" />
            <Skeleton className="h-4 w-11/12 rounded" />
            <Skeleton className="h-4 w-3/5 rounded" />
          </div>
        </div>
      </article>
    </div>
  );
}

export function EventCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="overflow-hidden rounded-xl border border-border-default bg-surface-card"
    >
      <Skeleton className="aspect-video w-full rounded-none" />
      <div className="space-y-3 p-5">
        <Skeleton className="h-4 w-28 rounded" />
        <Skeleton className="h-5 w-4/5 rounded" />
        <Skeleton className="h-4 w-full rounded" />
        <Skeleton className="h-4 w-2/3 rounded" />
        <Skeleton className="h-4 w-24 rounded" />
      </div>
    </div>
  );
}

export function EventsGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div aria-busy="true">
      <LoadingStatus label="جارٍ تحميل الفعاليات…" />
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: count }, (_, index) => (
          <EventCardSkeleton key={index} />
        ))}
      </div>
    </div>
  );
}

/** Homepage skeleton: hero + search, stats strip, latest events, faculties. */
export function HomePageSkeleton() {
  return (
    <main dir="rtl" aria-busy="true" className="min-w-0 bg-surface-page">
      <LoadingStatus label="جارٍ تحميل الصفحة الرئيسية…" />
      <section aria-hidden="true" className="border-b border-border-subtle bg-gradient-to-b from-home-hero-start/70 via-home-hero-mid/40 to-surface-page py-12 lg:py-16">
        <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <Skeleton className="h-12 w-80 max-w-full rounded-xl" />
            <Skeleton className="h-5 w-full max-w-xl rounded" />
          </div>
          <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-border-default bg-surface-card p-4 shadow-sm sm:flex-row">
            <Skeleton className="h-12 flex-1 rounded-xl" />
            <Skeleton className="h-12 w-full rounded-xl sm:w-28" />
            <Skeleton className="h-12 w-full rounded-xl sm:w-32" />
          </div>
        </div>
      </section>
      <section aria-hidden="true" className="border-b border-border-default bg-surface-card py-6">
        <div className="mx-auto grid w-full max-w-[1320px] grid-cols-3 gap-4 px-4 sm:px-6 lg:px-8">
          {Array.from({ length: 3 }, (_, index) => (
            <div key={index} className="space-y-2">
              <Skeleton className="h-4 w-24 max-w-full rounded" />
              <Skeleton className="h-8 w-16 rounded" />
            </div>
          ))}
        </div>
      </section>
      <section className="mx-auto w-full max-w-[1320px] px-4 py-10 sm:px-6 lg:px-8">
        <div aria-hidden="true" className="mb-6 flex items-end justify-between gap-4">
          <div className="space-y-3">
            <Skeleton className="h-8 w-64 max-w-[70vw] rounded-lg" />
            <Skeleton className="h-4 w-80 max-w-[80vw] rounded" />
          </div>
          <Skeleton className="hidden h-10 w-28 rounded-lg sm:block" />
        </div>
        <EventsGridSkeleton count={6} />
      </section>
    </main>
  );
}

/** Public listing skeleton: heading, filter panel, event cards. */
export function EventsListingSkeleton() {
  return (
    <main dir="rtl" aria-busy="true" className="py-8">
      <LoadingStatus label="جارٍ تحميل الفعاليات…" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div aria-hidden="true" className="mb-8 flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="space-y-3">
            <Skeleton className="h-9 w-48 rounded-lg" />
            <Skeleton className="h-4 w-72 max-w-[80vw] rounded" />
          </div>
          <Skeleton className="h-9 w-24 rounded-lg" />
        </div>
        <div aria-hidden="true" className="mb-6 space-y-4 rounded-xl border border-border-default bg-surface-card p-5">
          <Skeleton className="h-10 w-full rounded-lg" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }, (_, index) => (
              <Skeleton key={index} className="h-10 rounded-lg" />
            ))}
          </div>
        </div>
        <Skeleton className="mb-4 h-4 w-32 rounded" />
        <EventsGridSkeleton count={6} />
      </div>
    </main>
  );
}

/** Faculties directory skeleton: heading, search, faculty cards. */
export function FacultiesSkeleton() {
  return (
    <main dir="rtl" aria-busy="true" className="min-h-screen bg-surface-page py-10">
      <LoadingStatus label="جارٍ تحميل الكليات…" />
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div aria-hidden="true" className="mb-8 space-y-3">
          <Skeleton className="h-9 w-56 rounded-lg" />
          <Skeleton className="h-4 w-72 max-w-[80vw] rounded" />
        </div>
        <Skeleton className="mb-8 h-11 w-full max-w-xl rounded-lg" />
        <div aria-hidden="true" className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 9 }, (_, index) => (
            <div key={index} className="flex items-center gap-4 rounded-2xl border border-border-default bg-surface-card p-5">
              <Skeleton className="h-12 w-12 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-5 w-3/4 rounded" />
                <Skeleton className="h-3.5 w-1/3 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}

/** Full admin shell skeleton, shown while the session is being checked. */
export function AdminShellSkeleton() {
  return (
    <div dir="rtl" aria-busy="true" className="min-h-screen bg-surface-page">
      <LoadingStatus label="جارٍ تحميل لوحة الإدارة…" />
      <header aria-hidden="true" className="sticky top-0 z-50 border-b border-border-default bg-surface-card shadow-sm">
        <div className="mx-auto flex h-20 w-full max-w-[1320px] items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Skeleton className="h-14 w-14 rounded-xl" />
            <Skeleton className="hidden h-5 w-56 rounded sm:block" />
          </div>
          <div className="hidden items-center gap-6 lg:flex">
            {Array.from({ length: 3 }, (_, index) => (
              <Skeleton key={index} className="h-4 w-20 rounded" />
            ))}
            <Skeleton className="h-10 w-32 rounded-lg" />
          </div>
          <Skeleton className="h-10 w-10 rounded-lg lg:hidden" />
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <DashboardSkeleton />
      </main>
    </div>
  );
}
