import Image from 'next/image'
import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import { publicEventSelect } from '@/features/events/lib/event-query'
import { buildPublicEventOrderBy, buildPublicEventWhere, parsePublicEventFilters, resolvePublicEventFilters, PUBLIC_PAGE_SIZE } from '@/server/public-events/filters'
import PublicChrome from '@/features/public/ui/PublicChrome'
import { getActor } from '@/server/auth/actor'
import PublicEventFilterControls from '@/features/public/ui/PublicEventFilterControls'
import { formatCairoDate } from '@/lib/dates'

export const dynamic = 'force-dynamic'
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

export default async function EventsListing({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const actor = await getActor()
  const params = toParams(await searchParams)
  const requestedFilters = parsePublicEventFilters(params)
  const scopeExplicit = params.has('scope')
  const now = new Date()
  const where = buildPublicEventWhere(requestedFilters, now)

  const result = await (async () => {
    try {
      return {
        ok: true as const,
        data: await prisma.$transaction([
          prisma.event.findMany({ where, skip: (requestedFilters.page - 1) * PUBLIC_PAGE_SIZE, take: PUBLIC_PAGE_SIZE, orderBy: buildPublicEventOrderBy(requestedFilters), select: publicEventSelect }),
          prisma.event.count({ where }),
          prisma.faculty.findMany({ orderBy: { name: 'asc' }, select: { name: true, slug: true } }),
          prisma.category.findMany({ orderBy: { name: 'asc' }, select: { name: true, slug: true } }),
        ]),
      }
    } catch (error) {
      console.error('Failed to load public events:', error instanceof Error ? error.name : 'Unknown error')
      return { ok: false as const }
    }
  })()

  if (!result.ok) {
    return <PublicChrome active="events" role={actor?.role || null}><main dir="rtl" className="p-8 text-center text-error">تعذر تحميل الفعاليات. يرجى المحاولة مرة أخرى.</main></PublicChrome>
  }

  let [events, totalCount] = result.data
  const [, , faculties, categories] = result.data
  const resolved = resolvePublicEventFilters(requestedFilters, totalCount, scopeExplicit)
  const filters = resolved.filters
  if (resolved.fellBackToAll) {
    try {
      const fallbackWhere = buildPublicEventWhere(filters, now)
      ;[events, totalCount] = await prisma.$transaction([
        prisma.event.findMany({ where: fallbackWhere, skip: 0, take: PUBLIC_PAGE_SIZE, orderBy: buildPublicEventOrderBy(filters), select: publicEventSelect }),
        prisma.event.count({ where: fallbackWhere }),
      ])
    } catch (error) {
      console.error('Failed to load fallback public events:', error instanceof Error ? error.name : 'Unknown error')
    }
  }
  const totalPages = Math.ceil(totalCount / PUBLIC_PAGE_SIZE)

  return (
    <PublicChrome active="events" role={actor?.role || null}><main dir="rtl" className="py-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col items-center justify-between gap-4 sm:flex-row"><div><h1 className="text-3xl font-bold text-on-surface">دليل الفعاليات</h1><p className="text-text-secondary text-sm">تصفح الفعاليات وابحث حسب الكلية أو المجال</p></div><Link href="/" className="rounded-lg border border-border-default px-3 py-1.5 text-sm text-text-secondary">الرئيسية</Link></div>
        <form method="get" className="mb-6 rounded-xl border border-border-default bg-surface-card p-5">
          <input name="q" defaultValue={filters.q} placeholder="ابحث في العنوان أو الملخص" className="mb-4 h-10 w-full rounded-lg border border-border-default bg-surface-page px-4" />
          <PublicEventFilterControls filters={filters} faculties={faculties} categories={categories} />
          <div className="mt-4 flex justify-end gap-2"><button type="submit" className="h-10 rounded-lg bg-primary-container px-5 font-semibold text-white">تطبيق</button><Link href="/events" className="inline-flex h-10 items-center rounded-lg border border-border-default px-4 text-text-secondary">مسح الكل</Link></div>
        </form>
        {resolved.fellBackToAll && totalCount > 0 && <p className="mb-4 rounded-xl border border-border-default bg-surface-card px-4 py-3 text-sm text-text-secondary" role="status">لا توجد فعاليات قادمة مطابقة حاليًا، لذلك نعرض أحدث الفعاليات المنشورة.</p>}
        <p className="mb-4 text-sm text-text-secondary">{totalCount} فعالية مطابقة</p>
        {events.length === 0 ? <div className="rounded-xl border border-border-default bg-surface-card py-12 text-center text-text-secondary"><h2 className="font-bold">لا توجد فعاليات مطابقة</h2><p className="mt-2 text-sm">لم نعثر على فعالية بهذه الشروط. جرّب تغيير الفلاتر أو <Link className="text-primary underline" href="/events">مسحها وعرض الكل</Link>.</p></div> : <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">{events.map((event) => <Link key={event.id} href={`/events/${event.slug}`} className="group overflow-hidden rounded-xl border border-border-default bg-surface-card transition-all hover:border-primary/40 hover:shadow-lg"><Image src={event.coverImageUrl} alt={event.title} width={400} height={225} className="object-cover transition-transform duration-500 group-hover:scale-105" /><div className="p-5"><div className="mb-3 text-sm font-semibold text-primary">{formatCairoDate(event.startAt)}</div><h2 className="mb-2 line-clamp-2 font-bold text-on-surface group-hover:text-primary">{event.title}</h2><p className="mb-3 line-clamp-2 text-sm text-text-secondary">{event.summary}</p><div className="text-sm text-text-secondary">{event.faculty?.name || 'كلية'}</div></div></Link>)}</div>}
        {totalPages > 1 && <nav className="mt-8 flex justify-center gap-2" aria-label="صفحات الفعاليات">{filters.page > 1 && <Link className="rounded-lg border border-border-default px-4 py-2" href={pageHref(filters, filters.page - 1)}>السابق</Link>}<span className="px-4 py-2 text-sm text-text-secondary">صفحة {filters.page} من {totalPages}</span>{filters.page < totalPages && <Link className="rounded-lg border border-border-default px-4 py-2" href={pageHref(filters, filters.page + 1)}>التالي</Link>}</nav>}
      </div>
    </main></PublicChrome>
  )
}
