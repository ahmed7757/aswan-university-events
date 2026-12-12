import Image from "next/image"
import Link from "next/link"
import PublicChrome from "@/features/public/ui/PublicChrome"
import { prisma } from "@/lib/prisma"
import { publicEventSelect } from "@/features/events/lib/event-query"
import { getActor } from "@/server/auth/actor"
import { buildPublicDomainBreakdown, publicHomeDomains, publicHomeEventOrderBy, publicHomeEventWhere } from "@/server/public-home"

export const dynamic = "force-dynamic"

async function getHomeData() {
  const startOfTodayInCairo = new Date(new Date().toLocaleDateString("en-US", { timeZone: "Africa/Cairo" }))
  const [events, faculties, facultyGroups, categories, categoryGroups, publishedCount, upcomingCount] = await Promise.all([
    prisma.event.findMany({ where: publicHomeEventWhere, orderBy: publicHomeEventOrderBy, take: 6, select: publicEventSelect }),
    prisma.faculty.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, slug: true } }),
    prisma.event.groupBy({ by: ["facultyId"], where: publicHomeEventWhere }),
    prisma.category.findMany({ where: { slug: { in: publicHomeDomains.map((domain) => domain.slug) } }, select: { id: true, slug: true, name: true } }),
    prisma.event.groupBy({ by: ["categoryId"], where: publicHomeEventWhere, _count: { _all: true } }),
    prisma.event.count({ where: publicHomeEventWhere }),
    prisma.event.count({ where: { ...publicHomeEventWhere, startAt: { gte: startOfTodayInCairo } } }),
  ])
  return { events, faculties, publishedFacultyCount: facultyGroups.length, publishedCount, upcomingCount, domainBreakdown: buildPublicDomainBreakdown(publicHomeDomains.map((domain) => ({ ...domain, id: categories.find((category) => category.slug === domain.slug)?.id, name: categories.find((category) => category.slug === domain.slug)?.name || domain.name })), categoryGroups) }
}

function displayDate(value: Date | string) {
  return new Date(value).toLocaleDateString("ar-EG", { timeZone: "Africa/Cairo", year: "numeric", month: "long", day: "numeric" })
}

export default async function HomePage() {
  const actor = await getActor()
  let data: Awaited<ReturnType<typeof getHomeData>> | null = null
  try { data = await getHomeData() } catch (error) { console.error("Failed to load homepage data:", error) }
  const previewFaculties = (data?.faculties || []).slice(0, 6)
  const events = data?.events || []

  return <PublicChrome active="home" role={actor?.role || null}>
    <main dir="rtl" className="min-w-0 bg-surface-page">
      <section id="search-section" className="border-b border-border-subtle bg-gradient-to-b from-[#eaf4f7]/70 via-[#f3f9f9]/40 to-surface-page py-12 lg:py-16"><div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8"><div className="max-w-3xl"><h1 className="text-3xl font-bold leading-tight text-on-surface sm:text-4xl lg:text-5xl">فعاليات جامعة أسوان</h1><p className="mt-4 text-base leading-7 text-text-secondary">تصفح الفعاليات المنشورة وابحث حسب العنوان أو الملخص.</p></div><form action="/events" method="get" className="mt-8 flex flex-col gap-3 rounded-2xl border border-border-default bg-surface-card p-4 shadow-sm sm:flex-row"><label htmlFor="homepage-search" className="sr-only">ابحث في الفعاليات</label><input id="homepage-search" name="q" type="search" placeholder="ابحث في العنوان أو الملخص" className="h-12 min-w-0 flex-1 rounded-xl border border-border-default bg-surface-page px-4 text-sm text-on-surface outline-none focus:border-primary focus:ring-2 focus:ring-primary/20" /><button type="submit" className="h-12 rounded-xl bg-primary-container px-6 font-semibold text-white focus:outline-none focus:ring-2 focus:ring-primary">بحث</button><Link href="/events" className="inline-flex h-12 items-center justify-center rounded-xl border border-border-default px-5 text-sm font-semibold text-on-surface focus:outline-none focus:ring-2 focus:ring-primary">كل الفعاليات</Link></form></div></section>

      <section className="border-b border-border-default bg-surface-card py-6"><div className="mx-auto flex w-full max-w-[1320px] items-start justify-between gap-2 px-4 sm:px-6 lg:px-8"><div><p className="whitespace-nowrap text-[11px] leading-4 text-text-secondary sm:text-sm">الفعاليات المنشورة</p><p className="mt-1 text-xl font-bold text-on-surface sm:text-2xl">{data ? data.publishedCount : "—"}</p></div><div><p className="whitespace-nowrap text-[11px] leading-4 text-text-secondary sm:text-sm">الكليات المشاركة</p><p className="mt-1 text-xl font-bold text-on-surface sm:text-2xl">{data ? data.publishedFacultyCount : "—"}</p></div><div><p className="whitespace-nowrap text-[11px] leading-4 text-text-secondary sm:text-sm">الفعاليات القادمة</p><p className="mt-1 text-xl font-bold text-on-surface sm:text-2xl">{data ? data.upcomingCount : "—"}</p></div></div></section>

      <section className="py-12" aria-labelledby="events-title"><div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8"><div className="mb-6 flex items-end justify-between gap-4"><div><h2 id="events-title" className="text-2xl font-bold text-on-surface">أحدث الفعاليات المنشورة</h2><p className="mt-2 text-sm text-text-secondary">فعاليات متاحة للتصفح من كليات الجامعة</p></div><Link href="/events" className="shrink-0 text-sm font-semibold text-primary hover:underline">كل الفعاليات</Link></div>{events.length === 0 ? <div className="rounded-xl border border-border-default bg-surface-card p-10 text-center text-text-secondary">لا توجد فعاليات منشورة حاليًا. ستظهر الفعاليات هنا بعد نشرها.<div><Link href="/events" className="mt-3 inline-block text-primary underline">تصفح دليل الفعاليات</Link></div></div> : <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">{events.map((event) => <Link key={event.id} href={`/events/${event.slug}`} className="group overflow-hidden rounded-xl border border-border-default bg-surface-card transition hover:border-primary/40 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary"><Image src={event.coverImageUrl} alt={event.title} width={600} height={338} className="aspect-video w-full object-cover" /><div className="p-5"><p className="text-sm text-text-secondary">{displayDate(event.startAt)}</p><h3 className="mt-2 line-clamp-2 font-bold text-on-surface group-hover:text-primary">{event.title}</h3><p className="mt-3 text-sm text-primary">{event.faculty?.name || "كلية"}</p><span className="mt-4 inline-block text-sm font-semibold text-primary">عرض التفاصيل</span></div></Link>)}</div>}</div></section>

      <section className="border-y border-border-default bg-surface-card py-12" aria-labelledby="faculties-title"><div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8"><div className="mb-6 flex items-end justify-between gap-4"><div><h2 id="faculties-title" className="text-2xl font-bold text-on-surface">كليات الجامعة</h2><p className="mt-2 text-sm text-text-secondary">تصفح الفعاليات حسب الكلية</p></div><Link href="/faculties" className="shrink-0 text-sm font-semibold text-primary hover:underline">عرض جميع الكليات</Link></div><div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">{previewFaculties.map((faculty) => <Link key={faculty.id} href={`/events?faculty=${faculty.slug}&scope=all`} className="rounded-xl border border-border-default bg-surface-card p-4 text-center transition hover:border-primary/50 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-primary"><span className="material-symbols-outlined text-3xl text-primary">school</span><h3 className="mt-3 text-sm font-bold text-on-surface">{faculty.name}</h3></Link>)}</div></div></section>

      <section className="py-12" aria-labelledby="domain-breakdown-title"><div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-8"><h2 id="domain-breakdown-title" className="text-2xl font-bold text-on-surface">الفعاليات حسب المجال</h2><p className="mb-6 mt-2 text-sm text-text-secondary">توزيع الفعاليات المنشورة على المجالات</p>{data?.domainBreakdown.every((domain) => domain.count === 0) ? <div className="rounded-xl border border-border-default bg-surface-card p-8 text-center text-text-secondary">لا توجد فعاليات منشورة لعرض توزيعها حسب المجال.</div> : <div className="space-y-4 rounded-xl border border-border-default bg-surface-card p-5">{data?.domainBreakdown.map((domain) => <div key={domain.slug} className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-2 text-sm sm:grid-cols-[7rem_1fr_auto] sm:items-center sm:gap-3"><div dir="rtl" className="col-span-2 flex w-full flex-row items-center justify-between sm:contents"><span className="truncate font-semibold text-on-surface">{domain.name}</span><span className="min-w-20 text-left text-text-secondary sm:col-start-3">{domain.count} <span className="sr-only sm:not-sr-only">({domain.percentage}٪)</span></span></div><div className="col-span-2 row-start-2 h-2 w-full overflow-hidden rounded-full bg-surface-subtle sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:h-3" aria-hidden="true"><div className="h-full rounded-full bg-primary-container" style={{ width: `${domain.percentage}%` }} /></div></div>)}</div>}</div></section>
    </main>
  </PublicChrome>
}
