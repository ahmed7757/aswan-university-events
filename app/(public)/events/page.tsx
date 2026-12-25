import { connection } from "next/server";
import { prisma } from '@/lib/prisma'
import { loadPublicEventsListing } from '@/server/events/query'
import { parsePublicEventFilters, PUBLIC_PAGE_SIZE } from '@/server/public-events/filters'
import PublicEventFilterControls from '@/features/public/ui/PublicEventFilterControls'
import { Suspense } from 'react'
import { EventsListingSkeleton } from '@/features/loading/ui/skeletons'
import type { Metadata } from 'next'
import { logger } from '@/lib/logger'
import { Search } from 'lucide-react'
import Icon from '@/features/ui/Icon'
import { Button, ButtonLink } from "@/features/ui/Button"
import { Input } from "@/features/ui/Input"
import { Card } from "@/features/ui/Card"
import { EmptyState, ErrorState } from "@/features/ui/EmptyState"
import { EventCard } from "@/features/events/ui/EventCard"
import { CalendarDays } from "lucide-react"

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
    return <main dir="rtl" className="mx-auto max-w-container-page page-gutter py-section"><Card><ErrorState message="تعذر تحميل الفعاليات. يرجى المحاولة مرة أخرى." action={<ButtonLink href="/events" variant="secondary">المحاولة مرة أخرى</ButtonLink>} /></Card></main>
  }

  const { events, totalCount, faculties, categories, filters } = result.data
  const resolved = { fellBackToAll: result.data.fellBackToAll }
  const totalPages = Math.ceil(totalCount / PUBLIC_PAGE_SIZE)

  return (
    <main dir="rtl">
      <section data-surface="dark" className="bg-brand-deep-teal py-section">
        <div className="mx-auto max-w-container-page page-gutter">
          <div><h1 className="text-headline-lg font-bold text-on-primary text-balance">دليل الفعاليات</h1><p className="mt-2 max-w-2xl text-base leading-relaxed text-on-primary/80">تصفح الفعاليات وابحث حسب الكلية أو المجال</p></div>
        </div>
      </section>
      <div className="mx-auto max-w-container-page page-gutter py-section">
        <form key={params.toString()} method="get" className="relative mb-6 grid grid-cols-1 gap-3 rounded-2xl border border-border-default bg-surface-card p-5">
          <div className="min-w-0">
            <label htmlFor="events-search" className="mb-2 block text-sm font-medium text-on-surface-variant">البحث</label>
            <div className="relative">
              <Icon icon={Search} size={18} className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-text-secondary" />
              <Input id="events-search" name="q" type="search" defaultValue={filters.q} placeholder="ابحث بالعنوان أو الملخص" className="ps-10 pe-20" />
              <Button type="submit" className="absolute inset-y-0 end-0 rounded-e-lg rounded-s-none px-5">بحث</Button>
            </div>
          </div>
          <PublicEventFilterControls filters={filters} appliedFilters={requestedFilters} faculties={faculties} categories={categories} />
        </form>
        {resolved.fellBackToAll && totalCount > 0 && <p className="mb-4 rounded-xl border border-border-default bg-surface-card px-4 py-3 text-sm text-text-secondary" role="status">لا توجد فعاليات قادمة مطابقة حاليًا، لذلك نعرض أحدث الفعاليات المنشورة.</p>}
        <p className="mb-4 text-body-sm text-text-secondary" role="status" aria-live="polite">{`${totalCount} فعالية مطابقة`}</p>
        {events.length === 0 ? <Card><EmptyState icon={CalendarDays} title="لا توجد فعاليات مطابقة" message="لم نعثر على فعالية بهذه الشروط. جرّب تغيير الفلاتر أو مسحها وعرض الكل." action={<ButtonLink href="/events" variant="secondary">مسح الفلاتر وعرض الكل</ButtonLink>} /></Card> : <div className="stagger-enter grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">{events.map((event) => <EventCard key={event.id} event={event} showSummary zoomCover headingLevel={2} sizes="(min-width: 1024px) 403px, (min-width: 768px) 48vw, 100vw" />)}</div>}
        {totalPages > 1 && <nav className="mt-8 flex justify-center gap-2" aria-label="صفحات الفعاليات">{filters.page > 1 && <ButtonLink variant="secondary" href={pageHref(filters, filters.page - 1)}>السابق</ButtonLink>}<span className="inline-flex min-h-11 items-center px-4 py-2 text-sm text-text-secondary">صفحة {filters.page} من {totalPages}</span>{filters.page < totalPages && <ButtonLink variant="secondary" href={pageHref(filters, filters.page + 1)}>التالي</ButtonLink>}</nav>}
      </div>
    </main>
  )
}
