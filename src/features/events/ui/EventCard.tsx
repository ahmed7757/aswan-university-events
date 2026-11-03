"use client"

import Link from 'next/link'
import Image from 'next/image'
import { CalendarIcon, MapPinIcon, ClockIcon } from '@heroicons/react/24/outline'
import { Event } from '../types/event.types'
import { getEventStatusText, getEventStatusColor } from '@/lib/validation/validation.utils'

interface EventCardProps {
  event: Event
  viewMode?: 'grid' | 'list'
}

export default function EventCard({ event, viewMode = 'grid' }: EventCardProps) {
  const status = getEventStatusText(getEventStatusFromDate(event.startAt, event.endAt))

  if (viewMode === 'list') {
    return (
      <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 overflow-hidden">
        <div className="flex flex-col sm:flex-row">
          <div className="sm:w-48 h-48 sm:h-auto relative">
            <Image
              src={event.coverImageUrl}
              alt={event.title}
              fill
              className="object-cover"
            />
          </div>
          <div className="p-6 flex-1">
            <div className="flex items-start justify-between mb-2">
              <h3 className="text-xl font-semibold text-gray-900 line-clamp-1">
                {event.title}
              </h3>
              <span className={`px-3 py-1 text-sm font-medium rounded-full ${getEventStatusColor(getEventStatusFromDate(event.startAt, event.endAt))}`}>\n                {status}
              </span>
            </div>
            <p className="text-gray-600 line-clamp-2 mb-4">\n              {event.summary}
            </p>
            <div className="flex flex-wrap gap-4 text-sm text-gray-500 mb-4">\n              <div className="flex items-center">\n                <CalendarIcon className="h-4 w-4 mr-1" />\n                {formatDateForDisplay(event.startAt)}
              </div>\n              {event.format === 'IN_PERSON' && event.venue && (\n                <div className="flex items-center">\n                  <MapPinIcon className="h-4 w-4 mr-1" />\n                  {event.venue}
                </div>\n              )} \n            </div>\n            <Link\n              href={`/events/${event.slug}`}\n              className="inline-block bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >\n              عرض التفاصيل
            </Link>\n          </div>\n        </div>\n      </div>\n    )\n  }

  return (\n    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 overflow-hidden">\n      <div className="relative h-48">\n        <Image\n          src={event.coverImageUrl}\n          alt={event.title}\n          fill\n          className="object-cover"
        />\n        <span className={`absolute top-2 right-2 px-2 py-1 text-xs font-medium rounded-full ${getEventStatusColor(getEventStatusFromDate(event.startAt, event.endAt))}`}>\n          {status}\n        </span>\n      </div>\n      <div className="p-6">\n        <h3 className="text-lg font-semibold text-gray-900 line-clamp-2 mb-2">\n          {event.title}\n        </h3>\n        <p className="text-gray-600 text-sm line-clamp-3 mb-4">\n          {event.summary}\n        </p>\n        <div className="flex items-center text-sm text-gray-500 mb-4">\n          <CalendarIcon className="h-4 w-4 mr-1" />\n          <span>{formatDateForDisplay(event.startAt)}</span>\n        </div>\n        <Link\n          href={`/events/${event.slug}`}\n          className="block w-full bg-blue-600 text-white text-center py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
        >\n          عرض التفاصيل\n        </Link>\n      </div>\n    </div>\n  )\n}

function formatDateForDisplay(date: Date): string {\n  return new Date(date).toLocaleDateString('ar-EG', {\n    year: 'numeric',\n    month: 'long',\n    day: 'numeric',\n  })\n}

function getEventStatusFromDate(startAt: Date, endAt: Date): 'upcoming' | 'ongoing' | 'past' {\n  const now = new Date()\n  if (startAt > now) return 'upcoming'\n  if (endAt < now) return 'past'\n  return 'ongoing'\n}