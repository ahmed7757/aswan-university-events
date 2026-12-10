"use client"

import Link from 'next/link'
import Image from 'next/image'
import { CalendarIcon, MapPinIcon } from '@heroicons/react/24/outline'
import { Event } from '../types/event.types'
import { cn } from '@/lib/utils'

interface EventCardProps {
  event: Event
  viewMode?: 'grid' | 'list'
}

export default function EventCard({ event, viewMode = 'grid' }: EventCardProps) {
  const status = getEventStatusText(getEventStatusFromDate(event.startAt, event.endAt))

  if (viewMode === 'list') {
    return (
      <div className={cn("event-card flex flex-col sm:flex-row", viewMode === 'list' && 'w-full')}>
        <div className="relative sm:w-48 h-48 sm:h-auto min-w-0 overflow-hidden rounded-l-lg">
          <Image
            src={event.coverImageUrl}
            alt={event.title}
            fill
            sizes="(min-width: 640px) 192px, 100vw"
            className="object-cover"
          />
        </div>
        <div className="p-4 sm:p-6 flex-1 min-w-0">
          <div className="flex items-start justify-between mb-2">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 line-clamp-1 truncate">
              {event.title}
            </h3>
            <span className={cn("status-badge", getEventStatusBadgeClass(getEventStatusFromDate(event.startAt, event.endAt)))} >
              {status}
            </span>
          </div>
          <p className="text-gray-600 line-clamp-2 mb-4">
            {event.summary}
          </p>
          <div className="flex flex-wrap gap-3 sm:gap-4 text-sm text-gray-500 mb-4">
            <div className="flex items-center">
              <CalendarIcon className="h-4 w-4 mr-1" />
              <span className="truncate">{formatDateForDisplay(event.startAt)}</span>
            </div>
            {event.format === 'IN_PERSON' && event.venue && (
              <div className="flex items-center">
                <MapPinIcon className="h-4 w-4 mr-1" />
                <span className="truncate">{event.venue}</span>
              </div>
            )}
          </div>
          <Link
            href={`/events/${event.slug}`}
            className={cn("action-btn primary inline-flex w-full sm:w-auto")}
          >
            <span className="material-symbols-outlined text-[16px]">visibility</span>
            عرض التفاصيل
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="event-card">
      <div className="relative aspect-video overflow-hidden rounded-t-lg">
        <Image
          src={event.coverImageUrl}
          alt={event.title}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
          className="object-cover"
        />
        <span className={cn("status-badge absolute top-2 right-2", getEventStatusBadgeClass(getEventStatusFromDate(event.startAt, event.endAt)))}>
          {status}
        </span>
      </div>
      <div className="p-4 sm:p-6">
        <h3 className="text-base sm:text-lg font-bold text-gray-900 line-clamp-2 mb-2">
          {event.title}
        </h3>
        <p className="text-gray-600 text-xs sm:text-sm line-clamp-3 mb-4">
          {event.summary}
        </p>
        <div className="flex items-center text-xs sm:text-sm text-gray-500 mb-4">
          <CalendarIcon className="h-4 w-4 mr-1" />
          <span>{formatDateForDisplay(event.startAt)}</span>
        </div>
        <Link
          href={`/events/${event.slug}`}
          className={cn("action-btn primary w-full")}
        >
          عرض التفاصيل
        </Link>
      </div>
    </div>
  )
}

function formatDateForDisplay(date: Date | string): string {
  return new Date(date).toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function getEventStatusFromDate(startAt: Date | string, endAt: Date | string): 'upcoming' | 'ongoing' | 'past' {
  const now = new Date()
  const start = new Date(startAt)
  const end = new Date(endAt)
  if (start > now) return 'upcoming'
  if (end < now) return 'past'
  return 'ongoing'
}

function getEventStatusText(status: 'upcoming' | 'ongoing' | 'past'): string {
  switch (status) {
    case 'upcoming':
      return ' قادم'
    case 'ongoing':
      return ' جارٍ'
    case 'past':
      return ' منتهٍ'
    default:
      return status
  }
}

function getEventStatusBadgeClass(status: 'upcoming' | 'ongoing' | 'past'): string {
  switch (status) {
    case 'upcoming':
      return 'published'
    case 'ongoing':
      return 'published'
    case 'past':
      return 'draft'
    default:
      return ''
  }
}