import Image from 'next/image'
import { connection } from "next/server";
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { loadPublicEventsListing } from '@/server/events/query'
import { parsePublicEventFilters, PUBLIC_PAGE_SIZE } from '@/server/public-events/filters'
import PublicEventFilterControls from '@/features/public/ui/PublicEventFilterControls'
import { formatCairoDate } from '@/lib/dates'
import { Suspense } from 'react'
import { EventsListingSkeleton } from '@/features/loading/ui/skeletons'
import type { Metadata } from 'next'
import { logger } from '@/lib/logger'

export const metadata: Metadata = {
  title: 'الفعاليات',
  description: 'تصفح الفعاليات المنشورة في جامعة أسوان وابحث حسب العنوان أو الملخص.',
  // Filters live in searchParams; the canonical stays the bare path.
  alternates: { canonical: '/events' },
}


type SearchParams = Record<string, string | string[] | undefined>

function toParams(values: SearchParams) {
  const params = new URLSearchParams()
  Object.entries(values).forEach(([key, value]) => Array.isArray(value) ? value.forEach((item) => params.append(key, item)) : value && params.set(key, value))
  return params
}

function pageHref(filters: ReturnType<typeof parsePublicEventFilters>, page: number) {
  const params = new URLSearchParams()
  if (filters.q) params.set('q', filters.q)
  if (filters.faculty) params.set('faculty', filters.faculty)
  if (filters.domain) params.set('domain', filters.domain)
  if (filters.scope !== 'upcoming') params.set('scope', filters.scope)
  if (filters.sort !== 'startAt_ASC') params.set('sort', filters.sort)
  params.set('page', String(page))
  return `/events?${params.toString()}`
}

export default function EventsListing({ searchParams }: { searchParams: Promise<SearchParams> }) {
  // Static shell; search results stream from the child and are never cached.
  return (
    <Suspense fallback={<EventsListingSkeleton />}>
      <EventsResults searchParams={searchParams} />
    </Suspense>
  )
}

async function EventsResults({ searchParams }: { searchParams: Promise<SearchParams> }) {
  await connection();
  const params = toParams(await searchParams)
  const requestedFilters = parsePublicEventFilters(params)
  const scopeExplicit = params.has('scope')

  const result = await (async () => {
    try {
      return {
        ok: true as const,
        data: await loadPublicEventsListing(prisma, requestedFilters, scopeExplicit),
      }
    } catch (error) {
      logger.error('public-events', 'Failed to load public events', error)
      return { ok: false as const }
    }
  })()

  if (!result.ok) {
    return <main dir="rtl" className="p-8 text-center text-error" role="alert"><p>تعذر تحميل الفعاليات. يرجى المحاولة مرة أخرى.</p><Link href="/" className="mt-3 inline-block text-primary underline">العودة إلى الرئيسية</Link></main>
  }

  const { events, totalCount, faculties, categories, filters } = result.data
  const resolved = { fellBackToAll: result.data.fellBackToAll }
  const totalPages = Math.ceil(totalCount / PUBLIC_PAGE_SIZE)

  return (
    <main dir="rtl">
      <section data-surface="dark" className="bg-brand-deep-teal py-section">
        <div className="mx-auto max-w-container-page page-gutter">
          <div className="flex flex-col items-center justify-between gap-4 sm:flex-row"><div><h1 className="text-headline-lg font-bold text-on-primary text-balance">دليل الفعاليات</h1><p className="text-on-primary/80 text-sm">تصفح الفعاليات وابحث حسب الكلية أو المجال</p></div><Link href="/" className="rounded-lg border border-on-primary/30 px-3 py-1.5 text-sm text-on-primary">الرئيسية</Link></div>
        </div>
      </section>
      <div className="mx-auto max-w-container-page page-gutter py-section">
        <form method="get" className="mb-6 rounded-2xl border border-border-default bg-surface-card p-5">
          <input name="q" defaultValue={filters.q} placeholder="ابحث في العنوان أو الملخص" className="mb-4 h-10 w-full rounded-lg border border-border-default bg-surface-page px-4" />
          <PublicEventFilterControls filters={filters} faculties={faculties} categories={categories} />
          <div className="mt-4 flex justify-end gap-2"><button type="submit" className="h-10 rounded-lg bg-primary-container px-5 font-semibold text-on-primary">تطبيق</button><Link href="/events" className="inline-flex h-10 items-center rounded-lg border border-border-default px-4 text-text-secondary">مسح الكل</Link></div>
        </form>
        {resolved.fellBackToAll && totalCount > 0 && <p className="mb-4 rounded-xl border border-border-default bg-surface-card px-4 py-3 text-sm text-text-secondary" role="status">لا توجد فعاليات قادمة مطابقة حاليًا، لذلك نعرض أحدث الفعاليات المنشورة.</p>}
        <p className="mb-4 text-sm text-text-secondary">{totalCount} فعالية مطابقة</p>
        {events.length === 0 ? <div className="rounded-xl border border-border-default bg-surface-card py-12 text-center text-text-secondary"><h2 className="font-bold text-balance">لا توجد فعاليات مطابقة</h2><p className="mt-2 text-sm">لم نعثر على فعالية بهذه الشروط. جرّب تغيير الفلاتر أو <Link className="text-primary underline" href="/events">مسحها وعرض الكل</Link>.</p></div> : <div className="stagger-enter grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">{events.map((event) => <Link key={event.id} href={`/events/${event.slug}`} className="group overflow-hidden rounded-xl border border-border-default bg-surface-card transition-[border-color,box-shadow] duration-200 ease-out hover:border-primary/40 hover:shadow-md"><Image src={event.coverImageUrl} alt={event.title} width={400} height={225} sizes="(min-width: 1024px) 403px, (min-width: 768px) 48vw, 100vw" className="object-cover transition-transform duration-300 ease-out group-hover:scale-105" /><div className="p-5"><div className="mb-3 text-sm text-text-secondary">{formatCairoDate(event.startAt)}</div><h2 className="mb-2 line-clamp-2 font-bold text-on-surface group-hover:text-primary text-balance">{event.title}</h2><p className="mb-3 line-clamp-2 text-pretty text-sm text-text-secondary">{event.summary}</p><div className="text-sm text-text-secondary">{event.faculty?.name || 'كلية'}</div></div></Link>)}</div>}
        {totalPages > 1 && <nav className="mt-8 flex justify-center gap-2" aria-label="صفحات الفعاليات">{filters.page > 1 && <Link className="rounded-lg border border-border-default px-4 py-2" href={pageHref(filters, filters.page - 1)}>السابق</Link>}<span className="px-4 py-2 text-sm text-text-secondary">صفحة {filters.page} من {totalPages}</span>{filters.page < totalPages && <Link className="rounded-lg border border-border-default px-4 py-2" href={pageHref(filters, filters.page + 1)}>التالي</Link>}</nav>}
      </div>
    </main>
  )
}
