
import { eventCreateSchema, eventEditSchema, eventUpdateSchema } from '@/lib/validation/schemas'

const validCreate = {
  title: 'ندوة بحثية',
  description: 'وصف كامل',
  summary: '',
  facultyId: 'faculty-a',
  categoryId: 'category-a',
  fieldId: 'field-a',
  organizer: '',
  format: 'IN_PERSON',
  startAt: '2030-01-01T10:00:00.000Z',
  endAt: '2030-01-01T12:00:00.000Z',
  venue: '',
  onlineUrl: '',
  status: 'DRAFT',
}

describe('event validation schemas', () => {
  it('accepts a valid create payload and clears empty optional fields', () => {
    const parsed = eventCreateSchema.parse(validCreate)
    expect(parsed.title).toBe('ندوة بحثية')
    expect(parsed.summary).toBeUndefined()
    expect(parsed.organizer).toBeUndefined()
    expect(parsed.onlineUrl).toBeUndefined()
  })

  it('rejects create payloads with the existing Arabic messages', () => {
    const missingTitle = eventCreateSchema.safeParse({ ...validCreate, title: '' })
    expect(missingTitle.success).toBe(false)
    if (!missingTitle.success) {
      expect(missingTitle.error.issues).toContainEqual(
        expect.objectContaining({ path: ['title'], message: 'العنوان مطلوب' }),
      )
    }

    const badDates = eventCreateSchema.safeParse({ ...validCreate, endAt: validCreate.startAt })
    expect(badDates.success).toBe(false)
    if (!badDates.success) {
      expect(badDates.error.issues).toContainEqual(
        expect.objectContaining({ path: ['endAt'], message: 'يجب أن يكون تاريخ الانتهاء بعد تاريخ البدء' }),
      )
    }
  })

  it('requires fieldId (المجال) on create but not on update', () => {
    const withoutField: Record<string, unknown> = { ...validCreate }
    delete withoutField.fieldId
    const missing = eventCreateSchema.safeParse(withoutField)
    expect(missing.success).toBe(false)
    if (!missing.success) {
      expect(missing.error.issues).toContainEqual(
        expect.objectContaining({ path: ['fieldId'], message: 'المجال مطلوب' }),
      )
    }
    expect(eventCreateSchema.safeParse({ ...validCreate, fieldId: '' }).success).toBe(false)
    expect(eventEditSchema.parse({ fieldId: 'field-b' })).toEqual({ fieldId: 'field-b' })
    expect(eventUpdateSchema.parse({})).toEqual({})
  })

  it('accepts partial edits and keeps empty strings for clearable fields', () => {
    expect(eventEditSchema.parse({})).toEqual({})
    const parsed = eventEditSchema.parse({ title: 'عنوان جديد', summary: '', onlineUrl: '' })
    expect(parsed.title).toBe('عنوان جديد')
    expect(parsed.summary).toBe('')
    expect(parsed.onlineUrl).toBe('')
  })

  it('rejects invalid edits with the create messages', () => {
    const emptyTitle = eventEditSchema.safeParse({ title: '' })
    expect(emptyTitle.success).toBe(false)
    if (!emptyTitle.success) {
      expect(emptyTitle.error.issues).toContainEqual(
        expect.objectContaining({ path: ['title'], message: 'العنوان مطلوب' }),
      )
    }
    expect(eventEditSchema.safeParse({ onlineUrl: 'not-a-url' }).success).toBe(false)
    expect(eventEditSchema.safeParse({ format: 'HYBRID' }).success).toBe(false)
  })

  it('strips fields that are not editable', () => {
    const parsed = eventEditSchema.parse({ title: 'عنوان', status: 'PUBLISHED', facultyId: 'faculty-b' })
    expect(parsed).toEqual({ title: 'عنوان' })
  })

  it('accepts partial updates through the update schema', () => {
    expect(eventUpdateSchema.parse({})).toEqual({})
    expect(eventUpdateSchema.parse({ status: 'PUBLISHED' })).toEqual({ status: 'PUBLISHED' })
    expect(eventUpdateSchema.safeParse({ title: '' }).success).toBe(false)
  })
})
