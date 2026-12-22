import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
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
