import { z } from 'zod'

export const adminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, 'كلمة المرور مطلوبة'),
})

export const eventCreateSchema = z.object({
  title: z.string().min(1, 'العنوان مطلوب'),
  description: z.string().min(1, 'الوصف الكامل مطلوب'),
  summary: z.string().optional(),
  facultyId: z.string().min(1, 'كلية مطلوبة'),
  categoryId: z.string().min(1, 'فئة مطلوبة'),
  organizer: z.string().optional(),
  format: z.enum(['IN_PERSON', 'ONLINE'], {
    required_error: 'يجب تحديد نوع الحدث',
  }),
  startAt: z.string().min(1, 'تاريخ ووقت البدء مطلوب'),
  endAt: z.string().min(1, 'تاريخ ووقت الانتهاء مطلوب'),
  venue: z.string().optional(),
  onlineUrl: z.string().url().optional(),
  coverImageUrl: z.string().url().min(1, 'الصورة الرئيسية مطلوبة'),
  coverImagePublicId: z.string().optional(),
  slug: z.string().optional(),
  registrationUrl: z.string().url().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED'], {
    required_error: 'يجب تحديد حالة الحدث',
  }),
})

export const eventUpdateSchema = eventCreateSchema.partial().extend({
  title: z.string().min(1, 'العنوان مطلوب').optional(),
  status: z.enum(['DRAFT', 'PUBLISHED']).optional(),
})

export const eventFilterSchema = z.object({
  title: z.string().optional(),
  faculty: z.string().optional(),
  category: z.string().optional(),
  status: z.enum(['DRAFT', 'PUBLISHED']).optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  page: z.string().optional(),
  pageSize: z.string().optional(),
  sort: z.string().optional(),
})

// Public visitors must never be able to select an event status. Public routes
// always enforce PUBLISHED themselves.
export const publicEventFilterSchema = eventFilterSchema.omit({ status: true })

export const slugSchema = z.object({
  slug: z.string().min(1, 'slug مطلوب'),
})

export type EventFormData = z.infer<typeof eventCreateSchema>
export type EventUpdateData = z.infer<typeof eventUpdateSchema>
export type EventFilter = z.infer<typeof eventFilterSchema>
export type PublicEventFilter = z.infer<typeof publicEventFilterSchema>

export function parseEventFormData(formData: FormData): EventFormData {
  const raw = Object.fromEntries(formData.entries())

  const parsed = eventCreateSchema.parse(raw)

  return {
    ...parsed,
    startAt: new Date(parsed.startAt).toISOString(),
    endAt: new Date(parsed.endAt).toISOString(),
  }
}

export function validateEventDates(startAt: Date, endAt: Date): string | null {
  if (endAt <= startAt) {
    return 'يجب أن يكون تاريخ الانتهاء بعد تاريخ البدء'
  }

  const now = new Date()
  if (startAt < now) {
    return 'لا يمكن أن يكون تاريخ البدء في الماضي'
  }

  return null
}

export function getValidationErrorMessage(error: z.ZodError): string {
  const errors = error.issues.map(issue => issue.message).join(', ')
  return `راجع البيانات المدخلة: ${errors}`
}
