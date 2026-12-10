import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date, locale: string = 'ar'): string {
  return new Date(date).toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function formatDateForDisplay(date: Date | string): string {
  return new Date(date).toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function getEventStatus(startAt: Date, endAt: Date): 'upcoming' | 'ongoing' | 'past' {
  const now = new Date()
  if (startAt > now) return 'upcoming'
  if (endAt < now) return 'past'
  return 'ongoing'
}

export function getEventStatusFromDate(startAt: Date | string, endAt: Date | string): 'upcoming' | 'ongoing' | 'past' {
  const now = new Date()
  const start = new Date(startAt)
  const end = new Date(endAt)
  if (start > now) return 'upcoming'
  if (end < now) return 'past'
  return 'ongoing'
}

export function getEventStatusText(status: 'upcoming' | 'ongoing' | 'past'): string {
  switch (status) {
    case 'upcoming': return 'قادم'
    case 'ongoing': return 'قائم'
    case 'past': return 'منتهى'
    default: return status
  }
}

export function getEventStatusBadgeClass(status: 'upcoming' | 'ongoing' | 'past'): string {
  switch (status) {
    case 'upcoming': return 'bg-blue-100 text-blue-800'
    case 'ongoing': return 'bg-green-100 text-green-800'
    case 'past': return 'bg-gray-100 text-gray-800'
    default: return ''
  }
}

export function generateSlug(title: string): string {
  const cleaned = title
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/[^\wء-ي\-]/g, '')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '')
  return cleaned ? `${cleaned}-${Date.now().toString().slice(-6)}` : `event-${Date.now()}`
}

export function calculateEventDuration(startAt: Date | string, endAt: Date | string): string {
  if (!startAt || !endAt) return ''

  const start = startAt instanceof Date ? startAt : new Date(startAt)
  const end = endAt instanceof Date ? endAt : new Date(endAt)

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return ''
  }

  const durationMs = end.getTime() - start.getTime()
  const days = Math.floor(durationMs / (1000 * 60 * 60 * 24))

  if (days === 0) {
    const hours = Math.floor(durationMs / (1000 * 60 * 60))
    return hours === 1 ? 'يوم واحد' : `${hours} أيام`
  }

  return days === 1 ? 'يوم واحد' : `${days} أيام`
}

export function isArabic(text: string): boolean {
  return /[؀-ۿ]/.test(text)
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}