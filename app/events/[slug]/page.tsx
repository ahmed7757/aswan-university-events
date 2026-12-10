"use client"

import Image from 'next/image'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { CalendarIcon, MapPinIcon, ClockIcon, UserIcon } from '@heroicons/react/24/outline'
import { useEffect, useState, Suspense } from 'react'
import { cn, formatDateForDisplay, calculateEventDuration, getEventStatusFromDate, getEventStatusText, getEventStatusBadgeClass } from '@/lib/utils'
import { Event } from '@/features/events/types/event.types'

function EventDetailsContent() {
  const params = useParams()
  const [event, setEvent] = useState<Event | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const slug = params.slug as string

  useEffect(() => {
    const fetchEvent = async () => {
      setIsLoading(true)
      try {
        const response = await fetch(`/api/public/events/${slug}`)
        if (!response.ok) {
          if (response.status === 404) {
            throw new Error("NOT_FOUND")
          }
          throw new Error("Failed to fetch event")
        }
        const data = await response.json()
        setEvent(data)
      } catch (err) {
        if (err instanceof Error && err.message === "NOT_FOUND") {
          setError("NOT_FOUND")
        } else {
          setError("Failed to load event")
        }
      } finally {
        setIsLoading(false)
      }
    }

    fetchEvent()
  }, [slug])

  const formatDate = (date: Date | string) => {
    return new Date(date).toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const getEventFormatText = (format: string) => {
    switch (format) {
      case 'IN_PERSON':
        return 'حضوري'
      case 'ONLINE':
        return 'عن بُعد'
      default:
        return format
    }
  }

  const getEventStatusText = (status: string) => {
    switch (status) {
      case 'PUBLISHED':
        return 'منشور'
      case 'DRAFT':
        return 'مسودة'
      default:
        return status
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (error === "NOT_FOUND") {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center px-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">الفعالية غير موجودة</h1>
          <p className="text-text-secondary mb-8">لم يتم العثور على الفعالية المطلوبة</p>
          <Link href="/events" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary-container text-white font-semibold hover:bg-brand-primary-hover transition-colors">
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
            العودة إلى القائمة
          </Link>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center px-4">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">حدث خطأ</h1>
          <p className="text-text-secondary mb-8">{error}</p>
          <Link href="/events" className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-primary-container text-white font-semibold hover:bg-brand-primary-hover transition-colors">
            <span className="material-symbols-outlined text-[20px]">arrow_back</span>
            العودة إلى القائمة
          </Link>
        </div>
      </div>
    )
  }

  if (!event) return null

  const status = getEventStatusText(getEventStatusFromDate(event.startAt, event.endAt))
  const statusClass = getEventStatusBadgeClass(getEventStatusFromDate(event.startAt, event.endAt))

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-border-default shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/events" className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border-default text-text-secondary hover:text-primary transition-colors text-sm font-medium">
              <span className="material-symbols-outlined text-[16px]">home</span>
              الرئيسية
            </Link>
            <span className="text-text-secondary text-sm">/ الفعاليات / {event.title}</span>
          </div>
        </div>
      </header>

      <main className="flex-grow p-6 sm:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
          {/* Event Header */}
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-4">
              <h1 className="text-3xl font-bold text-gray-900">{event.title}</h1>
              <span className={cn("status-badge", statusClass)}>
                {status}
              </span>
            </div>
            <p className="text-text-secondary max-w-2xl">
              {event.description}
            </p>
          </div>

          {/* Event Card - Full width preview */}
          <div className="bg-white rounded-2xl border border-border-default shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden mb-8">
            <div className="relative aspect-video w-full overflow-hidden">
              <Image
                src={event.coverImageUrl}
                alt={event.title}
                fill
                className="object-cover"
                priority
              />
              <span className={cn("absolute top-4 right-4 status-badge", statusClass)}>
                {status}
              </span>
              <div className="absolute bottom-4 right-4 flex items-center gap-2 text-white font-label-sm text-label-sm bg-black/40 backdrop-blur-md px-3 py-1 rounded-md">
                <span className="material-symbols-outlined text-[16px] text-tertiary-fixed-dim">event</span>
                <span>{formatDateForDisplay(event.startAt)} - {formatDateForDisplay(event.endAt)}</span>
              </div>
            </div>
            <div className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2.5 mb-4">
                <span className="inline-flex items-center gap-1.5 text-primary text-xs font-semibold bg-surface-subtle px-3 py-1.5 rounded-lg border border-border-default">
                  <span className="material-symbols-outlined text-[17px]">account_balance</span>
                  <span>{event.faculty?.name}</span>
                </span>
                <span className="inline-flex items-center gap-1 text-state-success text-xs font-semibold bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-100">
                  <span className="material-symbols-outlined text-[15px]">check_circle</span>
                  <span>معتمد أكاديمياً</span>
                </span>
              </div>

              <h3 className="text-2xl sm:text-3xl font-bold text-on-surface mb-4 leading-snug">
                {event.title}
              </h3>

              <p className="text-base sm:text-lg text-text-secondary leading-relaxed mb-6 max-w-3xl">
                {event.summary}
              </p>

              {/* Metadata Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-border-subtle mb-6">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-surface-subtle border border-border-default flex items-center justify-center text-primary shrink-0">
                    <span className="material-symbols-outlined text-[20px]">calendar_month</span>
                  </div>
                  <div>
                    <span className="font-label-sm text-xs text-text-secondary block">التاريخ</span>
                    <span className="font-headline-sm text-sm text-on-surface font-bold block">{formatDateForDisplay(event.startAt)} - {formatDateForDisplay(event.endAt)}</span>
                    <span className="font-body-sm text-xs text-text-secondary block mt-0.5">{calculateEventDuration(new Date(event.startAt), new Date(event.endAt))}</span>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-surface-subtle border border-border-default flex items-center justify-center text-primary shrink-0">
                    <span className="material-symbols-outlined text-[20px]">{event.format === 'IN_PERSON' ? 'location_on' : 'video_call'}</span>
                  </div>
                  <div>
                    <span className="font-label-sm text-xs text-text-secondary block">{event.format === 'IN_PERSON' ? 'المكان' : 'رابط الاجتماع'}</span>
                    <span className="font-headline-sm text-sm text-on-surface font-bold block truncate max-w-xs">
                      {event.format === 'IN_PERSON' ? (event.venue || '—') : (event.onlineUrl || '—')}
                    </span>
                  </div>
                </div>
              </div>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <Link
                  href={event.registrationUrl || "#"}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-primary-container hover:bg-brand-primary-hover text-white text-sm font-semibold shadow-sm transition-all duration-150 active:scale-98"
                >
                  <span className="material-symbols-outlined text-[20px]">event_available</span>
                  <span>التسجيل في الفعالية</span>
                </Link>
                {event.onlineUrl && event.format === 'ONLINE' && (
                  <a
                    href={event.onlineUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-surface-subtle border border-border-default text-text-secondary hover:bg-primary/10 hover:text-primary hover:border-primary/50 text-sm font-medium transition-all"
                  >
                    <span className="material-symbols-outlined text-[20px]">video_call</span>
                    <span>انضم للاجتماع</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          {/* Full Description */}
          <div className="bg-white rounded-2xl border border-border-default p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl sm:text-2xl font-bold text-on-surface mb-6">الوصف الكامل</h2>
            <div className="prose-ar max-w-none text-text-secondary leading-relaxed whitespace-pre-wrap">
              {event.description}
            </div>
          </div>

          {/* Meta Info */}
          <div className="mt-8 bg-white rounded-2xl border border-border-default p-6 sm:p-8 shadow-sm">
            <h2 className="text-lg sm:text-xl font-bold text-on-surface mb-4">معلومات إضافية</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-surface-subtle rounded-xl p-4">
                <span className="font-label-sm text-xs text-text-secondary block mb-1">المنظم</span>
                <span className="font-body-md font-medium text-on-surface">{event.organizer || '—'}</span>
              </div>
              <div className="bg-surface-subtle rounded-xl p-4">
                <span className="font-label-sm text-xs text-text-secondary block mb-1">الفئة</span>
                <span className="font-body-md font-medium text-on-surface">{event.category?.name || '—'}</span>
              </div>
              <div className="bg-surface-subtle rounded-xl p-4">
                <span className="font-label-sm text-xs text-text-secondary block mb-1">الكلية</span>
                <span className="font-body-md font-medium text-on-surface">{event.faculty?.name || '—'}</span>
              </div>
              <div className="bg-surface-subtle rounded-xl p-4">
                <span className="font-label-sm text-xs text-text-secondary block mb-1">رابط التسجيل</span>
                <span className="font-body-md font-medium text-on-surface truncate">{event.registrationUrl || '—'}</span>
              </div>
            </div>
          </div>

          {/* Gallery */}
          {event.images && event.images.length > 0 && (
            <div className="mt-8">
              <h2 className="text-xl sm:text-2xl font-bold mb-6">معرض الصور</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {event.images.map((image) => (
                  <div key={image.id} className="relative aspect-square">
                    <Image
                      src={image.url}
                      alt={image.altText || `${event.title} - صورة`}
                      fill
                      className="object-cover rounded-lg"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Related Events */}
          <div className="mt-12">
            <h2 className="text-xl sm:text-2xl font-bold mb-6">فعاليات مشابهة</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Related events would be fetched here */}
              <div className="col-span-full text-center py-8 text-text-secondary">
                <span className="material-symbols-outlined text-4xl mb-2">event</span>
                <p className="text-text-secondary">قريباً سيتم إضافة فعاليات مشابهة</p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

export default function EventDetailsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50 flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div></div>}>
      <EventDetailsContent />
    </Suspense>
  )
}