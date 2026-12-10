import { z } from 'zod'

export function formatValidationError(
  error: z.ZodError | readonly z.ZodIssue[] | string | null | undefined
): string {
  if (!error) return 'حدث خطأ في التحقق من البيانات'

  if (typeof error === 'string') return error

  const issues = error instanceof z.ZodError ? error.issues : error
  const messages = issues.map((issue) => {
    const path = issue.path.join(' -> ')
    return `${path}: ${issue.message}`
  })

  return messages.join(', ') || 'بيانات غير صالحة'
}

export function isRequiredField(field: string): boolean {
  return field.startsWith('*') || field.includes('(required)')
}

export function getFieldLabel(field: string): string {
  const labels: Record<string, string> = {
    title: 'العنوان',
    summary: 'الملخص',
    description: 'الوصف الكامل',
    faculty: 'الكلية',
    category: 'الفئة',
    organizer: 'المنظم',
    format: 'نوع الحدث',
    startAt: 'تاريخ ووقت البدء',
    endAt: 'تاريخ ووقت الانتهاء',
    venue: 'المكان',
    onlineUrl: 'رابط الاجتماع',
    coverImageUrl: 'الصورة الرئيسية',
    registrationUrl: 'رابط التسجيل',
    status: 'الحالة',
  }

  return labels[field] || field
}

export function sanitizeInput(input: string): string {
  return input
    .replace(/[<>"'&]/g, '')
    .trim()
}

export function generateErrorResponse(errors: readonly z.ZodIssue[], status: number = 400): Response {
  return Response.json(
    {
      error: {
        code: 'VALIDATION_ERROR',
        message: formatValidationError(errors),
        fields: errors.reduce((acc, error) => {
          const path = error.path?.join('.') || 'unknown'
          acc[path] = error.message
          return acc
        }, {} as Record<string, string>),
      },
    },
    { status }
  )
}

export function validateImageFile(file: File): string | null {
  const validTypes = ['image/jpeg', 'image/png', 'image/webp']
  const maxSize = 10 * 1024 * 1024 // 10MB

  if (!validTypes.includes(file.type)) {
    return 'نوع الملف غير مدعوم. الأنواع المدعومة: JPEG, PNG, WebP'
  }

  if (file.size > maxSize) {
    return 'حجم الملف كبير جدًا. الحد الأقصى: 10 ميجابايت'
  }

  return null
}

export function formatDateForDisplay(date: Date): string {
  return new Date(date).toLocaleDateString('ar-EG', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function formatDateForAPI(date: Date): string {
  return date.toISOString()
}

export function isToday(date: Date): boolean {
  const today = new Date()
  return date.toDateString() === today.toDateString()
}

export function getDaysUntil(date: Date): number {
  const today = new Date()
  const diffTime = date.getTime() - today.getTime()
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
}

export function getEventStatusFromDate(startAt: Date, endAt: Date): 'upcoming' | 'ongoing' | 'past' {
  const now = new Date()
  if (startAt > now) return 'upcoming'
  if (endAt < now) return 'past'
  return 'ongoing'
}

export function getEventStatusText(status: 'upcoming' | 'ongoing' | 'past'): string {
  const texts = {
    upcoming: 'قادم',
    ongoing: 'قائم',
    past: 'منتهى',
  }
  return texts[status] || status
}

export function getEventStatusColor(status: 'upcoming' | 'ongoing' | 'past'): string {
  const colors = {
    upcoming: 'bg-blue-100 text-blue-800',
    ongoing: 'bg-green-100 text-green-800',
    past: 'bg-gray-100 text-gray-800',
  }
  return colors[status] || ''
}