"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { PageHeading } from "@/features/admin/ui/PageHeading"
import Image from "next/image"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { cn } from "@/lib/utils"
import { toCairoDateTimeLocal } from "@/lib/dates"
import { eventCreateSchema, type EventFormData } from "@/lib/validation/schemas"
import { useUIStore } from "@/store/ui/ui.store"
import { CircleAlert, CloudUpload, Save, X } from 'lucide-react'
import Icon from '@/features/ui/Icon'
import { Spinner } from "@/features/ui/EmptyState"
import { FieldError, RequiredMark, SelectWithChevron } from "@/features/admin/ui/FormField"


interface EditEventFormProps {
  event: {
    id: string
    title: string
    description: string
    summary?: string | null
    facultyId: string
    categoryId: string
    organizer?: string | null
    format: string
    startAt: Date
    endAt: Date
    venue?: string | null
    onlineUrl?: string | null
    registrationUrl?: string | null
    coverImageUrl: string
    status: string
  }
  faculty: { id: string; name: string; slug: string }
  categories: Array<{ id: string; name: string; slug: string }>
}

export function EditEventForm({ event, categories }: EditEventFormProps) {
  const router = useRouter()
  const { addToast } = useUIStore()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [coverPreview] = useState<string | null>(event.coverImageUrl)

  const eventId = event.id

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<EventFormData>({
    resolver: zodResolver(eventCreateSchema),
    shouldFocusError: true,
    defaultValues: {
      title: event.title,
      description: event.description,
      summary: event.summary || "",
      facultyId: event.facultyId,
      categoryId: event.categoryId,
      organizer: event.organizer || "",
      format: event.format as EventFormData["format"],
      startAt: toCairoDateTimeLocal(event.startAt),
      endAt: toCairoDateTimeLocal(event.endAt),
      venue: event.venue || "",
      onlineUrl: event.onlineUrl || "",
      registrationUrl: event.registrationUrl || "",
      status: "DRAFT",
    },
  })

  const format = useWatch({ control, name: "format" })

  const onSubmit = async (data: EventFormData) => {
    setIsSubmitting(true)
    try {
      const response = await fetch(`/api/admin/events/${eventId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: data.title,
          description: data.description,
          summary: data.summary || "",
          categoryId: data.categoryId,
          organizer: data.organizer || "",
          format: data.format,
          startAt: data.startAt,
          endAt: data.endAt,
          venue: data.venue || "",
          onlineUrl: data.onlineUrl || "",
          registrationUrl: data.registrationUrl || "",
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error?.message || "فشل في تحديث الفعالية")
      }

      addToast("تم تحديث الفعالية بنجاح", "success")
      router.push(`/admin/events/${eventId}/preview`)
    } catch (error) {
      addToast(error instanceof Error ? error.message : "حدث خطأ أثناء التحديث", "error")
    } finally {
      setIsSubmitting(false)
    }
  }

  const isVenueRequired = format === "IN_PERSON"
  const isOnlineUrlRequired = format === "ONLINE"

  return (
    <>

        <div className="max-w-3xl mx-auto">
          <PageHeading title="تعديل الفعالية" description="حدث تغييرات على الفعالية ثم احفظ التغييرات" back />

          <form onSubmit={handleSubmit(onSubmit)} className="bg-surface-card rounded-2xl border border-border-default p-4 shadow-sm space-y-6 sm:p-6">
            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-on-surface-variant mb-2">
                عنوان الفعالية <RequiredMark />
              </label>
              <input
                id="title" aria-required="true" aria-invalid={errors.title ? true : undefined} aria-describedby={errors.title ? "title-error" : undefined}
                {...register("title")}
                type="text"
                placeholder="عنوان الفعالية"
                className={cn(
                  "w-full h-11 ps-4 pe-4 rounded-lg bg-surface-page border focus:border-primary text-on-surface font-body-md text-body-md transition-colors duration-150 placeholder:text-text-secondary",
                  errors.title && "border-error"
                )}
              />
              <FieldError id="title-error" message={errors.title?.message} />
            </div>

            {/* Summary */}
            <div>
              <label htmlFor="summary" className="block text-sm font-medium text-on-surface-variant mb-2">
                الملخص
              </label>
              <textarea
                id="summary" aria-invalid={errors.summary ? true : undefined} aria-describedby={errors.summary ? "summary-error" : undefined}
                {...register("summary")}
                rows={3}
                placeholder="ملخص مختصر للفعالية (اختياري)"
                className="w-full ps-4 pe-4 py-3 rounded-lg bg-surface-page border border-border-default focus:border-primary text-on-surface font-body-md text-body-md transition-colors duration-150 placeholder:text-text-secondary resize-none"
              />
              <FieldError id="summary-error" message={errors.summary?.message} />
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-on-surface-variant mb-2">
                الوصف الكامل <RequiredMark />
              </label>
              <textarea
                id="description" aria-required="true" aria-invalid={errors.description ? true : undefined} aria-describedby={errors.description ? "description-error" : undefined}
                {...register("description")}
                rows={6}
                placeholder="الوصف الكامل للفعالية"
                className="w-full ps-4 pe-4 py-3 rounded-lg bg-surface-page border border-border-default focus:border-primary text-on-surface font-body-md text-body-md transition-colors duration-150 placeholder:text-text-secondary resize-none"
              />
              <FieldError id="description-error" message={errors.description?.message} />
            </div>

            {/* Faculty & Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="facultyId" className="block text-sm font-medium text-on-surface-variant mb-2">
                  الكلية <RequiredMark />
                </label>
                <input type="hidden" {...register("facultyId")} />
                <SelectWithChevron
                  id="facultyId" aria-required="true" aria-invalid={errors.facultyId ? true : undefined} aria-describedby={errors.facultyId ? "facultyId-error" : undefined}
                  value={event.facultyId || ""}
                  disabled
                  className={cn(
                    "w-full h-11 ps-3 pe-8 rounded-lg bg-surface-page border focus:border-primary text-on-surface font-body-md text-body-md appearance-none cursor-not-allowed",
                    errors.facultyId && "border-error"
                  )}
                >
                  <option value={event.facultyId || ""}>الكلية المسندة</option>
                </SelectWithChevron>
                <FieldError id="facultyId-error" message={errors.facultyId?.message} />
              </div>

              <div>
                <label htmlFor="categoryId" className="block text-sm font-medium text-on-surface-variant mb-2">
                  الفئة <RequiredMark />
                </label>
                <SelectWithChevron
                  id="categoryId" aria-required="true" aria-invalid={errors.categoryId ? true : undefined} aria-describedby={errors.categoryId ? "categoryId-error" : undefined}
                  {...register("categoryId")}
                  className={cn(
                    "w-full h-11 ps-3 pe-8 rounded-lg bg-surface-page border focus:border-primary text-on-surface font-body-md text-body-md appearance-none cursor-pointer",
                    errors.categoryId && "border-error"
                  )}
                >
                  <option value="">اختر الفئة</option>
                  {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
                </SelectWithChevron>
                <FieldError id="categoryId-error" message={errors.categoryId?.message} />
              </div>
            </div>

            {/* Organizer */}
            <div>
              <label htmlFor="organizer" className="block text-sm font-medium text-on-surface-variant mb-2">
                المنظم
              </label>
              <input
                id="organizer" aria-invalid={errors.organizer ? true : undefined} aria-describedby={errors.organizer ? "organizer-error" : undefined}
                {...register("organizer")}
                type="text"
                placeholder="اسم المنظم (اختياري)"
                className="w-full h-11 ps-4 pe-4 rounded-lg bg-surface-page border border-border-default focus:border-primary text-on-surface font-body-md text-body-md transition-colors duration-150 placeholder:text-text-secondary"
              />
              <FieldError id="organizer-error" message={errors.organizer?.message} />
            </div>

            {/* Format & Dates */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="format" className="block text-sm font-medium text-on-surface-variant mb-2">
                  نوع الفعالية <RequiredMark />
                </label>
                <SelectWithChevron
                  id="format" aria-required="true" aria-invalid={errors.format ? true : undefined} aria-describedby={errors.format ? "format-error" : undefined}
                  {...register("format")}
                  className="w-full h-11 ps-3 pe-8 rounded-lg bg-surface-page border border-border-default focus:border-primary text-on-surface font-body-md text-body-md appearance-none cursor-pointer"
                >
                  <option value="IN_PERSON">حضوري</option>
                  <option value="ONLINE">أونلاين</option>
                </SelectWithChevron>
                <FieldError id="format-error" message={errors.format?.message} />
              </div>

              <div>
                <label htmlFor="startAt" className="block text-sm font-medium text-on-surface-variant mb-2">
                  تاريخ ووقت البدء <RequiredMark />
                </label>
                <input
                  id="startAt" aria-required="true" dir="ltr" aria-invalid={errors.startAt ? true : undefined} aria-describedby={errors.startAt ? "startAt-error" : undefined}
                  {...register("startAt")}
                  type="datetime-local"
                  className="w-full h-11 ps-4 pe-4 rounded-lg bg-surface-page border border-border-default focus:border-primary text-on-surface font-body-md text-body-md transition-colors duration-150"
                />
                <FieldError id="startAt-error" message={errors.startAt?.message} />
              </div>

              <div>
                <label htmlFor="endAt" className="block text-sm font-medium text-on-surface-variant mb-2">
                  تاريخ ووقت الانتهاء <RequiredMark />
                </label>
                <input
                  id="endAt" aria-required="true" dir="ltr" aria-invalid={errors.endAt ? true : undefined} aria-describedby={errors.endAt ? "endAt-error" : undefined}
                  {...register("endAt")}
                  type="datetime-local"
                  className="w-full h-11 ps-4 pe-4 rounded-lg bg-surface-page border border-border-default focus:border-primary text-on-surface font-body-md text-body-md transition-colors duration-150"
                />
                <FieldError id="endAt-error" message={errors.endAt?.message} />
              </div>
            </div>

            {/* Venue / Online URL */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className={isVenueRequired ? "" : "hidden"}>
                <label htmlFor="venue" className="block text-sm font-medium text-on-surface-variant mb-2">
                  المكان <RequiredMark />
                </label>
                <input
                  id="venue" aria-required={isVenueRequired} aria-invalid={errors.venue ? true : undefined} aria-describedby={errors.venue ? "venue-error" : undefined}
                  {...register("venue")}
                  type="text"
                  placeholder="اسم المكان (مثال: القاعة الكبرى - الحرم الجامعي)"
                  className="w-full h-11 ps-4 pe-4 rounded-lg bg-surface-page border border-border-default focus:border-primary text-on-surface font-body-md text-body-md transition-colors duration-150 placeholder:text-text-secondary"
                />
                <FieldError id="venue-error" message={errors.venue?.message} />
              </div>

              <div className={isOnlineUrlRequired ? "" : "hidden"}>
                <label htmlFor="onlineUrl" className="block text-sm font-medium text-on-surface-variant mb-2">
                  رابط الاجتماع <RequiredMark />
                </label>
                <input
                  id="onlineUrl" aria-required={isOnlineUrlRequired} dir="ltr" inputMode="url" autoComplete="url" aria-invalid={errors.onlineUrl ? true : undefined} aria-describedby={errors.onlineUrl ? "onlineUrl-error" : undefined}
                  {...register("onlineUrl")}
                  type="url"
                  placeholder="https://meet.example.com/..."
                  className="w-full h-11 ps-4 pe-4 rounded-lg bg-surface-page border border-border-default focus:border-primary text-on-surface font-body-md text-body-md transition-colors duration-150 placeholder:text-text-secondary"
                />
                <FieldError id="onlineUrl-error" message={errors.onlineUrl?.message} />
              </div>
            </div>

            {/* Registration URL */}
            <div>
              <label htmlFor="registrationUrl" className="block text-sm font-medium text-on-surface-variant mb-2">
                رابط التسجيل الخارجي
              </label>
              <input
                id="registrationUrl" dir="ltr" inputMode="url" autoComplete="url" aria-invalid={errors.registrationUrl ? true : undefined} aria-describedby={errors.registrationUrl ? "registrationUrl-error" : undefined}
                {...register("registrationUrl")}
                type="url"
                placeholder="https://register.example.com/... (اختياري)"
                className="w-full h-11 ps-4 pe-4 rounded-lg bg-surface-page border border-border-default focus:border-primary text-on-surface font-body-md text-body-md transition-colors duration-150 placeholder:text-text-secondary"
              />
              <FieldError id="registrationUrl-error" message={errors.registrationUrl?.message} />
            </div>

            {/* Cover Image */}
            <div>
              <label className="block text-sm font-medium text-on-surface-variant mb-2">
                الصورة الرئيسية <RequiredMark />
              </label>
              <div className="flex flex-col sm:flex-row gap-4 items-start">
                <div className="relative w-full sm:w-64 h-40 bg-surface-subtle border border-border-default rounded-xl overflow-hidden">
                  {coverPreview ? (
                    <>
                      <Image
                        src={coverPreview}
                        alt="معاينة الصورة الرئيسية"
                        fill
                        className="object-cover"
                        sizes="256px"
                      />
                      <span className="absolute bottom-2 start-2 rounded-lg bg-scrim/60 px-2 py-1 text-xs text-on-primary">الغلاف محفوظ ولا يتغير هنا</span>
                    </>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-center p-4">
                      <Icon icon={CloudUpload} size={36} className="text-text-secondary" />
                      <span className="text-sm text-text-secondary">لا يوجد غلاف متاح</span>
                    </div>
                  )}
                  <input
                    id="coverImage"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled
                    className="sr-only"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <p className="text-sm text-text-secondary">تعديل الغلاف مؤجل لخطوة رفع الغلاف.</p>
                  <FieldError id="coverImageUrl-error" message={errors.coverImageUrl?.message} />
                </div>
              </div>
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-on-surface-variant mb-2">
                الحالة
              </label>
              <div className="flex items-center gap-4">
                <label className="-ms-2 inline-flex min-h-11 items-center gap-2 px-2 cursor-pointer">
                  <input
                    type="radio"
                    {...register("status")}
                    value="DRAFT"
                    className="w-4 h-4 text-primary border-border-default"
                  />
                  <span className="text-sm font-medium">مسودة</span>
                </label>
                <span className="text-sm text-text-secondary">الحالة محمية: مسودة فقط</span>
              </div>
            </div>

            {/* Validation Error for Dates */}
            {(errors.startAt || errors.endAt) && (
              <div className="bg-error-container/50 border border-error/20 rounded-lg p-3">
                <p className="text-sm text-error">
                  <Icon icon={CircleAlert} size={16} className="inline-block align-middle" />
                  تأكد من أن تاريخ الانتهاء بعد تاريخ البدء
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-col-reverse gap-3 pt-6 border-t border-border-default sm:flex-row sm:items-center sm:justify-end sm:gap-4">
              <Link
                href="/admin/events"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 px-4 py-2 rounded-lg border border-border-default text-text-secondary hover:bg-surface-subtle text-sm font-medium transition-colors sm:w-auto"
              >
                <Icon icon={X} size={16} />
                إلغاء
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 px-6 py-2.5 sm:w-auto sm:min-w-44 rounded-lg bg-primary-container text-on-primary font-semibold [-webkit-tap-highlight-color:transparent] transition-[background-color,transform] duration-150 ease-out hover:bg-brand-primary-hover enabled:active:scale-96 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Spinner />
                    جاري الحفظ...
                  </>
                ) : (
                  <>
                    <Icon icon={Save} size={18} />
                    حفظ التغييرات
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
    </>
  )
}
