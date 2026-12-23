import Image from 'next/image'
import { connection } from "next/server";
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { loadCachedPublishedEvent, loadCachedRelatedPublishedEvents, resolvePublicEventSlug } from '@/server/public-events/detail'
import { Suspense } from 'react'
import { EventDetailSkeleton } from '@/features/loading/ui/skeletons'
import { siteName, siteUrl } from '@/lib/site'
import { EventCard } from '@/features/events/ui/EventCard'
import { EventDetail } from '@/features/events/ui/EventDetail'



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
        <EventDetail
          event={event}
          facultyHref={`/events?faculty=${encodeURIComponent(event.faculty.slug)}`}
        />

        {event.images.length > 0 && <section className="mt-8"><h2 className="mb-4 text-headline-md font-bold text-balance">معرض الصور</h2><div className="grid grid-cols-2 gap-4 md:grid-cols-4">{event.images.map((image) => <div key={image.id} className="relative aspect-square"><Image src={image.url} alt={image.altText || event.title} fill sizes="(min-width: 768px) 22vw, 50vw" className="rounded-lg object-cover" /></div>)}</div></section>}

        {related.length > 0 && <section className="mt-12"><h2 className="mb-6 max-w-full break-words text-headline-md font-bold leading-relaxed">فعاليات في المجال نفسه</h2><div className="grid grid-cols-1 gap-6 md:grid-cols-3">{related.map((relatedEvent) => <EventCard key={relatedEvent.id} event={relatedEvent} showDate={false} compact sizes="(min-width: 1024px) 304px, (min-width: 768px) 31vw, 100vw" />)}</div></section>}
      </div>
    </main>
  )
}
