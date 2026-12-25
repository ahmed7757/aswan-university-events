import { connection } from "next/server"
import Link from "next/link"
import { loadCachedPublicHomeData } from "@/server/events/query"
import { facultyIcon } from "@/features/faculties/presentation"
import Icon from '@/features/ui/Icon'
import { logger } from '@/lib/logger'
import { Button, ButtonLink } from "@/features/ui/Button"
import { Input } from "@/features/ui/Input"
import { Card } from "@/features/ui/Card"
import { EmptyState } from "@/features/ui/EmptyState"
import { EventCard } from "@/features/events/ui/EventCard"
import { CalendarDays, ChartColumn } from "lucide-react"



export default async function HomePage() {
  await connection();
  let data: Awaited<ReturnType<typeof loadCachedPublicHomeData>> | null = null
  try { data = await loadCachedPublicHomeData() } catch (error) { logger.error("public-home", "Failed to load homepage data", error) }
  const previewFaculties = (data?.faculties || []).slice(0, 6)
  const events = data?.events || []

  return (
    <main dir="rtl" className="min-w-0 bg-surface-page">
      <section id="search-section" data-surface="dark" className="min-h-[29.75rem] bg-brand-deep-teal py-section sm:min-h-[21.5rem] lg:min-h-[21.375rem] lg:py-section-lg"><div className="mx-auto w-full max-w-container-page page-gutter"><div className="max-w-3xl"><h1 className="text-display-hero-mobile font-bold leading-tight text-on-primary lg:text-display-hero text-balance">فعاليات جامعة أسوان</h1><p className="mt-4 text-base leading-7 text-on-primary/80">تصفح الفعاليات المنشورة وابحث حسب العنوان أو الملخص.</p></div><form action="/events" method="get" className="mt-8 flex flex-col gap-3 rounded-2xl border border-border-default bg-surface-card p-4 sm:flex-row"><label htmlFor="homepage-search" className="sr-only">ابحث في الفعاليات</label><Input id="homepage-search" name="q" type="search" placeholder="ابحث في العنوان أو الملخص" className="h-12 min-w-0 flex-1 bg-surface-page sm:w-auto" /><Button type="submit" size="lg" className="h-12 px-6">بحث</Button><ButtonLink href="/events" variant="secondary" className="h-12 px-5">كل الفعاليات</ButtonLink></form></div></section>

      <section className="py-10"><div className="mx-auto w-full max-w-container-page page-gutter"><Card className="grid grid-cols-3 px-3 py-5 sm:px-6"><div className="flex min-w-0 flex-col px-3 sm:px-6"><p className="line-clamp-2 min-h-8 text-label-sm text-text-secondary sm:min-h-5 sm:text-sm">الفعاليات المنشورة</p><p className="mt-auto whitespace-nowrap pt-1 text-headline-sm font-bold tabular-nums text-on-surface sm:text-headline-md">{data ? data.publishedCount : "—"}</p></div><div className="flex min-w-0 flex-col px-3 sm:px-6 border-s border-border-subtle"><p className="line-clamp-2 min-h-8 text-label-sm text-text-secondary sm:min-h-5 sm:text-sm">الكليات المشاركة</p><p className="mt-auto whitespace-nowrap pt-1 text-headline-sm font-bold tabular-nums text-on-surface sm:text-headline-md">{data ? data.publishedFacultyCount : "—"}</p></div><div className="flex min-w-0 flex-col px-3 sm:px-6 border-s border-border-subtle"><p className="line-clamp-2 min-h-8 text-label-sm text-text-secondary sm:min-h-5 sm:text-sm">الفعاليات القادمة</p><p className="mt-auto whitespace-nowrap pt-1 text-headline-sm font-bold tabular-nums text-on-surface sm:text-headline-md">{data ? data.upcomingCount : "—"}</p></div></Card></div></section>

      <section className="py-section" aria-labelledby="events-title"><div className="mx-auto w-full max-w-container-page page-gutter"><div className="mb-6 flex items-end justify-between gap-4"><div><h2 id="events-title" className="text-headline-md font-bold text-on-surface text-balance">أحدث الفعاليات المنشورة</h2><p className="mt-2 text-sm text-text-secondary">فعاليات متاحة للتصفح من كليات الجامعة</p></div><Link href="/events" className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center px-2 text-sm font-semibold text-primary hover:underline">كل الفعاليات</Link></div>{events.length === 0 ? <Card><EmptyState icon={CalendarDays} message="لا توجد فعاليات منشورة حاليًا. ستظهر الفعاليات هنا بعد نشرها." action={<ButtonLink href="/events" variant="ghost" className="text-primary underline">تصفح دليل الفعاليات</ButtonLink>} /></Card> : <div className="stagger-enter grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">{events.map((event) => <EventCard key={event.id} event={event} showDetailsLink sizes="(min-width: 1024px) 405px, (min-width: 768px) 48vw, 100vw" />)}</div>}</div></section>

      <section className="py-section" aria-labelledby="faculties-title"><div className="mx-auto w-full max-w-container-page page-gutter"><div className="mb-6 flex items-end justify-between gap-4"><div><h2 id="faculties-title" className="text-headline-md font-bold text-on-surface text-balance">كليات الجامعة</h2><p className="mt-2 text-sm text-text-secondary">تصفح الفعاليات حسب الكلية</p></div><Link href="/faculties" className="inline-flex min-h-11 shrink-0 items-center px-2 text-sm font-semibold text-primary hover:underline">عرض جميع الكليات</Link></div><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">{previewFaculties.map((faculty) => <Link key={faculty.id} href={`/events?faculty=${faculty.slug}&scope=all`} className="flex items-start gap-3 rounded-xl border border-border-default bg-surface-card p-4 transition hover:border-primary/50 hover:shadow-md"><h3 className="min-w-0 flex-1 text-sm font-bold text-on-surface">{faculty.name}</h3><Icon icon={facultyIcon(faculty.slug)} size={30} className="shrink-0 text-primary" /></Link>)}</div></div></section>

      <section className="py-section" aria-labelledby="domain-breakdown-title"><div className="mx-auto w-full max-w-container-page page-gutter"><h2 id="domain-breakdown-title" className="text-headline-md font-bold text-on-surface text-balance">الفعاليات حسب المجال</h2><p className="mb-6 mt-2 text-sm text-text-secondary">توزيع الفعاليات المنشورة على المجالات</p>{data?.domainBreakdown.every((domain) => domain.count === 0) ? <Card><EmptyState icon={ChartColumn} message="لا توجد فعاليات منشورة لعرض توزيعها حسب المجال." /></Card> : <Card className="space-y-4 p-5">{data?.domainBreakdown.map((domain) => <div key={domain.slug} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 gap-y-2 text-sm sm:grid-cols-[7rem_minmax(0,1fr)_auto] sm:items-center sm:gap-3"><div dir="rtl" className="col-span-2 flex w-full flex-row items-center justify-between sm:contents"><span className="truncate font-semibold text-on-surface">{domain.name}</span><span className="min-w-20 text-end text-text-secondary sm:col-start-3">{domain.count} <span className="sr-only sm:not-sr-only">({domain.percentage}٪)</span></span></div><div className="col-span-2 row-start-2 h-2 w-full overflow-hidden rounded-full bg-surface-subtle sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:h-3" aria-hidden="true"><div className="h-full rounded-full bg-primary-container" style={{ width: `${domain.percentage}%` }} /></div></div>)}</Card>}</div></section>
    </main>
  )
}
