import { z } from 'zod'

import { parseCairoDateTimeLocal } from '@/lib/dates'

const optionalText = z.string().optional().transform(value => value === '' ? undefined : value)

const optionalUrl = z.union([z.string().url(), z.literal('')]).optional().transform(value => value === '' ? undefined : value)

const eventCreateFields = z.object({
  title: z.string().min(1, 'العنوان مطلوب'),
  description: z.string().min(1, 'الوصف الكامل مطلوب'),
  summary: optionalText,
  facultyId: z.string().min(1, 'كلية مطلوبة'),
  categoryId: z.string().min(1, 'نوع الفعالية مطلوب'),
  fieldId: z.string({ required_error: 'المجال مطلوب' }).min(1, 'المجال مطلوب'),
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
  const startAt = parseCairoDateTimeLocal(data.startAt)
  const endAt = parseCairoDateTimeLocal(data.endAt)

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

// Edit payloads keep '' for clearable fields (the handler turns '' into a
// cleared value), so those fields stay plain optional strings instead of the
// create schema's '' -> undefined transforms. Everything else is derived
// from the create fields so messages and rules cannot drift apart.
export const eventEditSchema = eventCreateFields
  .pick({ title: true, description: true, categoryId: true, fieldId: true, format: true, startAt: true, endAt: true })
  .partial()
  .extend({
    summary: z.string().optional(),
    organizer: z.string().optional(),
    venue: z.string().optional(),
    onlineUrl: z.union([z.string().url(), z.literal('')]).optional(),
    registrationUrl: z.union([z.string().url(), z.literal('')]).optional(),
  })

export const eventUpdateSchema = eventCreateFields.partial()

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

export type EventFormData = z.infer<typeof eventCreateSchema>
