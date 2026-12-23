import Image from 'next/image'
import { connection } from "next/server";
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { loadCachedPublishedEvent, loadCachedRelatedPublishedEvents, formatCairoDateRange, resolvePublicEventSlug } from '@/server/public-events/detail'
import { Suspense } from 'react'
import { EventDetailSkeleton } from '@/features/loading/ui/skeletons'
import { siteName, siteUrl } from '@/lib/site'



export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const resolvedSlug = resolvePublicEventSlug(slug)
  const event = resolvedSlug ? await loadCachedPublishedEvent(resolvedSlug) : null
  // Decide the 404 before the shell streams, so missing/unpublished slugs
  // answer a real HTTP 404 instead of 200 with the not-found UI.
  if (!event) notFound()
  const description = event.summary || event.description.slice(0, 160)
  const url = `${siteUrl}/events/${event.slug}`
  return {
    // Title template in the root layout adds the brand.
    title: event.title,
    description,
    alternates: { canonical: `/events/${event.slug}` },
    openGraph: {
      title: event.title,
      description,
      url,
      siteName,
      type: 'article',
      images: [{ url: event.coverImageUrl }],
    },
    twitter: {
      card: 'summary_large_image',
      title: event.title,
      description,
      images: [event.coverImageUrl],
    },
  }
}

export default function PublicEventDetail({ params }: { params: Promise<{ slug: string }> }) {
  // Static shell; the event streams from the child, data served from cache.
  return (
    <Suspense fallback={<EventDetailSkeleton />}>
      <EventDetailContent params={params} />
    </Suspense>
  )
}

async function EventDetailContent({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params
  const resolvedSlug = resolvePublicEventSlug(slug)
  const event = resolvedSlug ? await loadCachedPublishedEvent(resolvedSlug) : null
  if (!event) notFound()

  const related = await loadCachedRelatedPublishedEvents(event.category.slug, event.id)
  const dateRange = formatCairoDateRange(event.startAt, event.endAt)
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Event',
    name: event.title,
    startDate: event.startAt.toISOString(),
    endDate: event.endAt.toISOString(),
    url: `${siteUrl}/events/${event.slug}`,
    image: [event.coverImageUrl],
    description: event.summary || event.description.slice(0, 160),
    inLanguage: 'ar',
    eventAttendanceMode:
      event.format === 'ONLINE'
        ? 'https://schema.org/OnlineEventAttendanceMode'
        : 'https://schema.org/OfflineEventAttendanceMode',
    location: { '@type': 'Place', name: event.venue || event.faculty.name },
    organizer: { '@type': 'Organization', name: event.organizer || 'جامعة أسوان' },
  }

  return (
    <main dir="rtl" className="min-h-screen bg-surface-page py-section">
      <div className="mx-auto max-w-5xl page-gutter">
        <nav aria-label="مسار التنقل" className="mb-6">
          <ol className="flex flex-wrap items-center gap-2 text-sm text-text-secondary">
            <li>
              <Link href="/events" className="-ms-2 inline-flex min-h-11 items-center px-2 text-primary hover:underline">الفعاليات</Link>
            </li>
            <li aria-hidden="true">/</li>
            <li aria-current="page" className="min-w-0 break-words">{event.title}</li>
          </ol>
        </nav>

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, '\u003c'),
          }}
        />
        <article className="overflow-hidden rounded-2xl border border-border-default bg-surface-card">
          <div className="relative aspect-video w-full overflow-hidden">
            <Image src={event.coverImageUrl} alt={event.title} fill priority sizes="(min-width: 1024px) 960px, (min-width: 640px) calc(100vw - 48px), calc(100vw - 32px)" className="object-cover" />
          </div>
          <div className="p-6 sm:p-8">
            <div className="mb-4 flex flex-wrap gap-2 text-sm">
              <Link href={`/events?faculty=${encodeURIComponent(event.faculty.slug)}`} className="inline-flex min-h-11 items-center rounded-lg bg-surface-subtle px-3 py-1.5 text-primary hover:underline">{event.faculty.name}</Link>
              <span className="inline-flex min-h-11 items-center rounded-lg border border-border-default bg-surface-card px-3 py-1.5 text-text-secondary">{event.category.name}</span>
            </div>
            <h1 className="mb-4 text-headline-lg font-bold text-on-surface text-balance">{event.title}</h1>
            {event.summary && <p className="mb-6 text-lg text-text-secondary">{event.summary}</p>}

            <div className="mb-6 grid grid-cols-1 gap-4 border-y border-border-subtle py-5 sm:grid-cols-2">
              <div><span className="block text-xs text-text-secondary">التاريخ والوقت</span><span className="font-semibold">{dateRange}</span></div>
              {event.venue && <div><span className="block text-xs text-text-secondary">المكان</span><span className="font-semibold">{event.venue}</span></div>}
              {event.organizer && <div><span className="block text-xs text-text-secondary">المنظم</span><span className="font-semibold">{event.organizer}</span></div>}
              {event.beneficiaries != null && <div><span className="block text-xs text-text-secondary">المستفيدون</span><span className="font-semibold">{event.beneficiaries}</span></div>}
            </div>

            <div className="mb-6 whitespace-pre-wrap leading-relaxed text-text-secondary">{event.description}</div>

            {(event.registrationUrl || (event.onlineUrl && event.format === 'ONLINE')) && <div className="flex flex-wrap gap-3">
              {event.registrationUrl && <a href={event.registrationUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg bg-primary-container px-5 py-3 font-semibold text-on-primary hover:bg-brand-primary-hover">التسجيل في الفعالية</a>}
              {event.onlineUrl && event.format === 'ONLINE' && <a href={event.onlineUrl} target="_blank" rel="noopener noreferrer" className="rounded-lg border border-border-default px-5 py-3 text-text-secondary hover:border-primary hover:text-primary">الانضمام للاجتماع</a>}
            </div>}
          </div>
        </article>

        {event.images.length > 0 && <section className="mt-8"><h2 className="mb-4 text-headline-md font-bold text-balance">معرض الصور</h2><div className="grid grid-cols-2 gap-4 md:grid-cols-4">{event.images.map((image) => <div key={image.id} className="relative aspect-square"><Image src={image.url} alt={image.altText || event.title} fill sizes="(min-width: 768px) 22vw, 50vw" className="rounded-lg object-cover" /></div>)}</div></section>}

        {related.length > 0 && <section className="mt-12"><h2 className="mb-6 max-w-full break-words text-headline-md font-bold leading-relaxed">فعاليات في المجال نفسه</h2><div className="grid grid-cols-1 gap-6 md:grid-cols-3">{related.map((relatedEvent) => <Link key={relatedEvent.id} href={`/events/${relatedEvent.slug}`} className="group flex h-full flex-col overflow-hidden rounded-xl border border-border-default bg-surface-card transition hover:shadow-md"><Image src={relatedEvent.coverImageUrl} alt={relatedEvent.title} width={400} height={225} sizes="(min-width: 1024px) 304px, (min-width: 768px) 31vw, 100vw" className="aspect-video w-full object-cover" /><div className="flex flex-1 flex-col p-4"><h3 className="line-clamp-2 font-bold group-hover:text-primary">{relatedEvent.title}</h3><p className="mt-auto pt-2 text-sm text-text-secondary">{relatedEvent.faculty?.name}</p></div></Link>)}</div></section>}
      </div>
    </main>
  )
}
