"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { cn, formatDateForDisplay, getEventStatusFromDate } from "@/lib/utils"
import { eventCreateSchema, type EventFormData } from "@/lib/validation/schemas"
import { useAuthStore } from "@/store/auth/auth.store"
import { useUIStore } from "@/store/ui/ui.store"

export default function EditEventPage() {
  const params = useParams()
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()
  const { addToast } = useUIStore()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [coverPreview, setCoverPreview] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isUnavailable, setIsUnavailable] = useState(false)
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([])

  const eventId = params.id as string
  const [existingEvent, setExistingEvent] = useState<{
    id: string
    title: string
    description: string
    summary?: string | null
    facultyId: string
    categoryId: string
    organizer?: string | null
    format: EventFormData["format"]
    startAt: string | Date
    endAt: string | Date
    venue?: string | null
    onlineUrl?: string | null
    registrationUrl?: string | null
    coverImageUrl: string
    status: string
  } | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
    reset,
  } = useForm<EventFormData>({
    resolver: zodResolver(eventCreateSchema),
    defaultValues: {
      format: "IN_PERSON",
      status: "DRAFT",
    },
  })

  const format = watch("format")
  const startAt = watch("startAt")
  const endAt = watch("endAt")

  useEffect(() => {
    if (!isAuthenticated) {
      router.push("/admin/login")
      return
    }
    const controller = new AbortController()

    async function loadEvent() {
      try {
        const [eventResponse, optionsResponse] = await Promise.all([
          fetch(`/api/admin/events/${eventId}`, { cache: "no-store", signal: controller.signal }),
          fetch("/api/admin/event-options", { cache: "no-store", signal: controller.signal }),
        ])

        if (!eventResponse.ok || !optionsResponse.ok) {
          setIsUnavailable(true)
          return
        }

        const event = await eventResponse.json()
        const options = await optionsResponse.json()
        setExistingEvent(event)
        setCategories(options.categories)

        const formattedStart = event.startAt.slice(0, 16)
        const formattedEnd = event.endAt.slice(0, 16)
        setCoverPreview(event.coverImageUrl)
        reset({
          title: event.title,
          description: event.description,
          summary: event.summary || "",
          facultyId: event.facultyId,
          categoryId: event.categoryId,
          organizer: event.organizer || "",
          format: event.format,
          startAt: formattedStart,
          endAt: formattedEnd,
          venue: event.venue || "",
          onlineUrl: event.onlineUrl || "",
          registrationUrl: event.registrationUrl || "",
          status: "DRAFT",
        })
      } catch (error) {
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          setIsUnavailable(true)
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false)
      }
    }

    void loadEvent()
    return () => controller.abort()
  }, [eventId, isAuthenticated, reset, router])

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

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-surface-page text-on-surface flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900">توجيه</h1>
          <p className="text-text-secondary mt-2">يرجى تسجيل الدخول للوصول إلى لوحة التحكم</p>
          <Link href="/admin/login" className="mt-4 inline-block px-6 py-3 rounded-lg bg-primary-container text-white font-semibold hover:bg-brand-primary-hover transition-colors">
            تسجيل الدخول
          </Link>
        </div>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    )
  }

  if (isUnavailable || !existingEvent) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-3">تعذر تحميل الفعالية</h1>
          <p className="text-text-secondary mb-6">الفعالية غير موجودة أو غير متاحة للتعديل</p>
          <Link href="/admin/events" className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-primary-container text-white font-semibold">
            العودة إلى القائمة
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-border-default shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="flex items-center gap-2 text-primary font-bold text-lg">
              <span className="material-symbols-outlined text-[20px]">dashboard</span>
              لوحة التحكم
            </Link>
            <span className="text-text-secondary text-sm">/ تعديل الفعالية</span>
          </div>
          <Link
            href="/admin/events"
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border-default text-text-secondary hover:bg-surface-subtle text-sm font-medium transition-colors"
          >
            <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            العودة
          </Link>
        </div>
      </header>

      <main className="flex-grow p-6 sm:p-6 lg:p-8">
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">تعديل الفعالية</h1>
            <p className="text-text-secondary">حدث تغييرات على الفعالية ثم احفظ التغييرات</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="bg-white rounded-2xl border border-border-default p-6 shadow-sm space-y-6">
            {/* Title */}
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                عنوان الفعالية <span className="text-error">*</span>
              </label>
              <input
                id="title"
                {...register("title")}
                type="text"
                placeholder="عنوان الفعالية"
                className={cn(
                  "w-full h-10 pr-4 pl-4 rounded-lg bg-surface-page border focus:border-primary focus:ring-2 focus:ring-primary/20 text-on-surface font-body-md text-body-md transition-all placeholder:text-text-secondary",
                  errors.title && "border-error"
                )}
                aria-invalid={errors.title ? "true" : "false"}
              />
              {errors.title && (
                <p className="mt-1 text-sm text-error">{errors.title.message}</p>
              )}
            </div>

            {/* Summary */}
            <div>
              <label htmlFor="summary" className="block text-sm font-medium text-gray-700 mb-2">
                الملخص
              </label>
              <textarea
                id="summary"
                {...register("summary")}
                rows={3}
                placeholder="ملخص مختصر للفعالية (اختياري)"
                className="w-full pr-4 pl-4 py-3 rounded-lg bg-surface-page border border-border-default focus:border-primary focus:ring-2 focus:ring-primary/20 text-on-surface font-body-md text-body-md transition-all placeholder:text-text-secondary resize-none"
              />
              {errors.summary && (
                <p className="mt-1 text-sm text-error">{errors.summary.message}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
                الوصف الكامل <span className="text-error">*</span>
              </label>
              <textarea
                id="description"
                {...register("description")}
                rows={6}
                placeholder="الوصف الكامل للفعالية"
                className="w-full pr-4 pl-4 py-3 rounded-lg bg-surface-page border border-border-default focus:border-primary focus:ring-2 focus:ring-primary/20 text-on-surface font-body-md text-body-md transition-all placeholder:text-text-secondary resize-none"
              />
              {errors.description && (
                <p className="mt-1 text-sm text-error">{errors.description.message}</p>
              )}
            </div>

            {/* Faculty & Category */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="facultyId" className="block text-sm font-medium text-gray-700 mb-2">
                  الكلية <span className="text-error">*</span>
                </label>
                <input type="hidden" {...register("facultyId")} />
                <select
                  id="facultyId"
                  value={existingEvent?.facultyId || ""}
                  disabled
                  className={cn(
                    "w-full h-10 pr-3 pl-8 rounded-lg bg-surface-page border focus:border-primary focus:ring-2 focus:ring-primary/20 text-on-surface font-body-md text-body-md appearance-none cursor-pointer",
                    errors.facultyId && "border-error"
                  )}
                >
                  <option value={existingEvent?.facultyId || ""}>الكلية المسندة</option>
                </select>
                {errors.facultyId && <p className="mt-1 text-sm text-error">{errors.facultyId.message}</p>}
              </div>

              <div>
                <label htmlFor="categoryId" className="block text-sm font-medium text-gray-700 mb-2">
                  الفئة <span className="text-error">*</span>
                </label>
                <select
                  id="categoryId"
                  {...register("categoryId")}
                  className={cn(
                    "w-full h-10 pr-3 pl-8 rounded-lg bg-surface-page border focus:border-primary focus:ring-2 focus:ring-primary/20 text-on-surface font-body-md text-body-md appearance-none cursor-pointer",
                    errors.categoryId && "border-error"
                  )}
                >
                  <option value="">اختر الفئة</option>
                  {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
                </select>
                {errors.categoryId && <p className="mt-1 text-sm text-error">{errors.categoryId.message}</p>}
              </div>
            </div>

            {/* Organizer */}
            <div>
              <label htmlFor="organizer" className="block text-sm font-medium text-gray-700 mb-2">
                المنظم
              </label>
              <input
                id="organizer"
                {...register("organizer")}
                type="text"
                placeholder="اسم المنظم (اختياري)"
                className="w-full h-10 pr-4 pl-4 rounded-lg bg-surface-page border border-border-default focus:border-primary focus:ring-2 focus:ring-primary/20 text-on-surface font-body-md text-body-md transition-all placeholder:text-text-secondary"
              />
            </div>

            {/* Format & Dates */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="format" className="block text-sm font-medium text-gray-700 mb-2">
                  نوع الفعالية <span className="text-error">*</span>
                </label>
                <select
                  id="format"
                  {...register("format")}
                  className="w-full h-10 pr-3 pl-8 rounded-lg bg-surface-page border border-border-default focus:border-primary focus:ring-2 focus:ring-primary/20 text-on-surface font-body-md text-body-md appearance-none cursor-pointer"
                >
                  <option value="IN_PERSON">حضوري</option>
                  <option value="ONLINE">أونلاين</option>
                </select>
              </div>

              <div>
                <label htmlFor="startAt" className="block text-sm font-medium text-gray-700 mb-2">
                  تاريخ ووقت البدء <span className="text-error">*</span>
                </label>
                <input
                  id="startAt"
                  {...register("startAt")}
                  type="datetime-local"
                  className="w-full h-10 pr-4 pl-4 rounded-lg bg-surface-page border border-border-default focus:border-primary focus:ring-2 focus:ring-primary/20 text-on-surface font-body-md text-body-md transition-all"
                />
                {errors.startAt && <p className="mt-1 text-sm text-error">{errors.startAt.message}</p>}
              </div>

              <div>
                <label htmlFor="endAt" className="block text-sm font-medium text-gray-700 mb-2">
                  تاريخ ووقت الانتهاء <span className="text-error">*</span>
                </label>
                <input
                  id="endAt"
                  {...register("endAt")}
                  type="datetime-local"
                  className="w-full h-10 pr-4 pl-4 rounded-lg bg-surface-page border border-border-default focus:border-primary focus:ring-2 focus:ring-primary/20 text-on-surface font-body-md text-body-md transition-all"
                />
                {errors.endAt && <p className="mt-1 text-sm text-error">{errors.endAt.message}</p>}
              </div>
            </div>

            {/* Venue / Online URL */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className={isVenueRequired ? "" : "hidden"}>
                <label htmlFor="venue" className="block text-sm font-medium text-gray-700 mb-2">
                  المكان <span className="text-error">*</span>
                </label>
                <input
                  id="venue"
                  {...register("venue")}
                  type="text"
                  placeholder="اسم المكان (مثال: القاعة الكبرى - الحرم الجامعي)"
                  className="w-full h-10 pr-4 pl-4 rounded-lg bg-surface-page border border-border-default focus:border-primary focus:ring-2 focus:ring-primary/20 text-on-surface font-body-md text-body-md transition-all placeholder:text-text-secondary"
                />
                {errors.venue && <p className="mt-1 text-sm text-error">{errors.venue.message}</p>}
              </div>

              <div className={isOnlineUrlRequired ? "" : "hidden"}>
                <label htmlFor="onlineUrl" className="block text-sm font-medium text-gray-700 mb-2">
                  رابط الاجتماع <span className="text-error">*</span>
                </label>
                <input
                  id="onlineUrl"
                  {...register("onlineUrl")}
                  type="url"
                  placeholder="https://meet.example.com/..."
                  className="w-full h-10 pr-4 pl-4 rounded-lg bg-surface-page border border-border-default focus:border-primary focus:ring-2 focus:ring-primary/20 text-on-surface font-body-md text-body-md transition-all placeholder:text-text-secondary"
                />
                {errors.onlineUrl && <p className="mt-1 text-sm text-error">{errors.onlineUrl.message}</p>}
              </div>
            </div>

            {/* Registration URL */}
            <div>
              <label htmlFor="registrationUrl" className="block text-sm font-medium text-gray-700 mb-2">
                رابط التسجيل الخارجي
              </label>
              <input
                id="registrationUrl"
                {...register("registrationUrl")}
                type="url"
                placeholder="https://register.example.com/... (اختياري)"
                className="w-full h-10 pr-4 pl-4 rounded-lg bg-surface-page border border-border-default focus:border-primary focus:ring-2 focus:ring-primary/20 text-on-surface font-body-md text-body-md transition-all placeholder:text-text-secondary"
              />
              {errors.registrationUrl && <p className="mt-1 text-sm text-error">{errors.registrationUrl.message}</p>}
            </div>

            {/* Cover Image */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                الصورة الرئيسية <span className="text-error">*</span>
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
                      <span className="absolute bottom-2 right-2 rounded-lg bg-black/60 px-2 py-1 text-xs text-white">الغلاف محفوظ ولا يتغير هنا</span>
                    </>
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-center p-4">
                      <span className="material-symbols-outlined text-4xl text-text-secondary">cloud_upload</span>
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
                  {errors.coverImageUrl && <p className="text-sm text-error">{errors.coverImageUrl.message}</p>}
                </div>
              </div>
            </div>

            {/* Status */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                الحالة
              </label>
              <div className="flex items-center gap-4">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    {...register("status")}
                    value="DRAFT"
                    className="w-4 h-4 text-primary border-border-default focus:ring-primary"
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
                  <span className="material-symbols-outlined text-[16px] inline-block align-middle">error</span>
                  تأكد من أن تاريخ الانتهاء بعد تاريخ البدء
                </p>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-4 pt-6 border-t border-border-default">
              <Link
                href="/admin/events"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-border-default text-text-secondary hover:bg-surface-subtle text-sm font-medium transition-colors"
              >
                <span className="material-symbols-outlined text-[16px]">close</span>
                إلغاء
              </Link>
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary-container text-white font-semibold hover:bg-brand-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                    جاري الحفظ...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[18px]">save</span>
                    حفظ التغييرات
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  )
}
