"use client"

import Image from 'next/image'
import { CalendarIcon, MapPinIcon, ClockIcon, UserIcon } from '@heroicons/react/24/outline'
import { Event } from '../types/event.types'

interface EventDetailsProps {
  event: Event
}

export default function EventDetails({ event }: EventDetailsProps) {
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

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
      <div className="relative h-64 md:h-96">
        <Image
          src={event.coverImageUrl}
          alt={event.title}
          fill
          sizes="(min-width: 768px) 896px, 100vw"
          className="object-cover"
          priority
        />
        <div className="absolute top-4 right-4">
          <span className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
            {getEventStatusText(event.status)}
          </span>
        </div>
      </div>

      <div className="p-6 md:p-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-4">{event.title}</h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="space-y-4">
            <div className="flex items-center text-gray-600">
              <CalendarIcon className="h-5 w-5 mr-3" />
              <div>
                <div className="font-semibold">التاريخ والوقت</div>
                <div className="text-sm">{formatDate(event.startAt)}</div>
                {new Date(event.endAt) > new Date(event.startAt) && (
                  <div className="text-sm">
                    حتى {formatDate(event.endAt)}
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center text-gray-600">
              <ClockIcon className="h-5 w-5 mr-3" />
              <div>
                <div className="font-semibold">نوع الحدث</div>
                <div className="text-sm">{getEventFormatText(event.format)}</div>
              </div>
            </div>

            {event.format === 'IN_PERSON' && event.venue && (
              <div className="flex items-center text-gray-600">
                <MapPinIcon className="h-5 w-5 mr-3" />
                <div>
                  <div className="font-semibold">المكان</div>
                  <div className="text-sm">{event.venue}</div>
                </div>
              </div>
            )}

            {event.format === 'ONLINE' && event.onlineUrl && (
              <div className="flex items-center text-gray-600">
                <svg className="h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 0V7m4 3a3 3 0 100-6M9 12a9 9 0 019 0V7m4 3a3 3 0 11-6 0M5 12H3m15 0h2M12 17v5m0-10l-7 7m14 0l-7-7" />
                </svg>
                <div>
                  <div className="font-semibold">رابط الاجتماع</div>
                  <div className="text-sm break-all">
                    <a
                      href={event.onlineUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-800"
                    >
                      {event.onlineUrl}
                    </a>
                  </div>
                </div>
              </div>
            )}

            {event.organizer && (
              <div className="flex items-center text-gray-600">
                <UserIcon className="h-5 w-5 mr-3" />
                <div>
                  <div className="font-semibold">المنظم</div>
                  <div className="text-sm">{event.organizer}</div>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-2">الفئة</h2>
              <div className="inline-block px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm">
                {event.category?.name}
              </div>
            </div>

            <div>
              <h2 className="text-lg font-semibold text-gray-900 mb-2">الكلية</h2>
              <div className="inline-block px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm">
                {event.faculty?.name}
              </div>
            </div>

            {event.duration && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-2">المدة</h2>
                <div className="text-sm text-gray-600">
                  {event.duration} دقيقة
                </div>
              </div>
            )}

            {event.registrationUrl && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 mb-2">التسجيل</h2>
                <a
                  href={event.registrationUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {event.registrationUrl.includes('zoom.us') || event.registrationUrl.includes('google.com') || event.registrationUrl.includes('teams.microsoft.com')
                    ? 'انضمام إلى الاجتماع'
                    : 'سجل الآن'}
                </a>
              </div>
            )}
          </div>
        </div>

        <div className="prose max-w-none mb-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">الوصف</h2>
          <div className="text-gray-700 whitespace-pre-wrap">{event.description}</div>
        </div>

        {event.images && event.images.length > 0 && (
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-4">المعرض</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {event.images.map((image, index) => (
                <div key={image.id} className="relative aspect-square">
                  <Image
                    src={image.url}
                    alt={image.altText || `صورة ${index + 1} للحادث ${event.title}`}
                    fill
                    sizes="(min-width: 768px) 25vw, 50vw"
                    className="object-cover rounded-lg"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}