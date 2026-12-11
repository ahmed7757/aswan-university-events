import { z } from 'zod'

const optionalText = z.string().optional().transform(value => value === '' ? undefined : value)

const optionalUrl = z.union([z.string().url(), z.literal('')]).optional().transform(value => value === '' ? undefined : value)

export const adminLoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1, 'كلمة المرور مطلوبة'),
})

const eventCreateFields = z.object({
  title: z.string().min(1, 'العنوان مطلوب'),
  description: z.string().min(1, 'الوصف الكامل مطلوب'),
  summary: optionalText,
  facultyId: z.string().min(1, 'كلية مطلوبة'),
  categoryId: z.string().min(1, 'فئة مطلوبة'),
  organizer: optionalText,
  format: z.enum(['IN_PERSON', 'ONLINE'], {
    required_error: 'يجب تحديد نوع الحدث',
  }),
  startAt: z.string().min(1, 'تاريخ ووقت البدء مطلوب'),
  endAt: z.string().min(1, 'تاريخ ووقت الانتهاء مطلوب'),
  venue: optionalText,
  onlineUrl: optionalUrl,
  coverImageUrl: optionalUrl,
  coverImagePublicId: optionalText,
  coverReceipt: optionalText,
  slug: optionalText,
  registrationUrl: optionalUrl,
  status: z.enum(['DRAFT', 'PUBLISHED'], {
    required_error: 'يجب تحديد حالة الحدث',
  }),
})

const validateEventDateFields = (data: z.infer<typeof eventCreateFields>, context: z.RefinementCtx) => {
  const startAt = new Date(data.startAt)
  const endAt = new Date(data.endAt)

  if (Number.isNaN(startAt.getTime())) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['startAt'], message: 'تاريخ البدء غير صالح' })
  }

  if (Number.isNaN(endAt.getTime())) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['endAt'], message: 'تاريخ الانتهاء غير صالح' })
  }

  if (!Number.isNaN(startAt.getTime()) && !Number.isNaN(endAt.getTime()) && endAt <= startAt) {
    context.addIssue({ code: z.ZodIssueCode.custom, path: ['endAt'], message: 'يجب أن يكون تاريخ الانتهاء بعد تاريخ البدء' })
  }
}

export const eventCreateSchema = eventCreateFields.superRefine(validateEventDateFields)

const eventEditableFields = z.object({
  title: z.string().min(1, 'العنوان مطلوب').optional(),
  description: z.string().min(1, 'الوصف الكامل مطلوب').optional(),
  summary: z.string().optional(),
  categoryId: z.string().min(1, 'فئة مطلوبة').optional(),
  organizer: z.string().optional(),
  format: z.enum(['IN_PERSON', 'ONLINE']).optional(),
  startAt: z.string().min(1, 'تاريخ ووقت البدء مطلوب').optional(),
  endAt: z.string().min(1, 'تاريخ ووقت الانتهاء مطلوب').optional(),
  venue: z.string().optional(),
  onlineUrl: z.union([z.string().url(), z.literal('')]).optional(),
  registrationUrl: z.union([z.string().url(), z.literal('')]).optional(),
})

export const eventEditSchema = eventEditableFields

export const eventUpdateSchema = eventCreateFields.partial().extend({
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
