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

export function getEventStatus(startAt: Date, endAt: Date): 'upcoming' | 'ongoing' | 'past' {
  const now = new Date()
  if (startAt > now) return 'upcoming'
  if (endAt < now) return 'past'
  return 'ongoing'
}

export function generateSlug(title: string): string {
  const cleaned = title
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/[^\w\u0621-\u064A\-]/g, '')
    .replace(/-{2,}/g, '-')
    .replace(/^-|-$/g, '')
  return cleaned ? `${cleaned}-${Date.now().toString().slice(-6)}` : `event-${Date.now()}`
}

export function calculateEventDuration(startAt: Date, endAt: Date): string {
  const durationMs = endAt.getTime() - startAt.getTime()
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