"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { cn, formatDateForDisplay, getEventStatusFromDate } from "@/lib/utils"
import { eventCreateSchema, type EventFormData } from "@/lib/validation/schemas"
import { useEventsStore } from "@/store/events/events.store"
import { useAuthStore } from "@/store/auth/auth.store"
import { useUIStore } from "@/store/ui/ui.store"

export default function EditEventPage() {
  const params = useParams()
  const router = useRouter()
  const { user, isAuthenticated } = useAuthStore()
  const { addToast } = useUIStore()
  const { events: storeEvents } = useEventsStore()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [coverImage, setCoverImage] = useState<File | null>(null)
  const [coverPreview, setCoverPreview] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const eventId = params.id as string
  const existingEvent = storeEvents.find(e => e.id === eventId)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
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
    if (existingEvent) {
      setCoverPreview(existingEvent.coverImageUrl)
      const formattedStart = (() => {
        const val = existingEvent.startAt
        if (typeof val === 'string') return val.slice(0, 16)
        return new Date(val).toISOString().slice(0, 16)
      })()
      const formattedEnd = (() => {
        const val = existingEvent.endAt
        if (typeof val === 'string') return val.slice(0, 16)
        return new Date(val).toISOString().slice(0, 16)
      })()
      reset({
        title: existingEvent.title,
        description: existingEvent.description,
        summary: existingEvent.summary || "",
        facultyId: existingEvent.facultyId,
        categoryId: existingEvent.categoryId,
        organizer: existingEvent.organizer || "",
        format: existingEvent.format,
        startAt: formattedStart,
        endAt: formattedEnd,
        venue: existingEvent.venue || "",
        onlineUrl: existingEvent.onlineUrl || "",
        registrationUrl: existingEvent.registrationUrl || "",
        status: existingEvent.status,
      })
    }
    setIsLoading(false)
  }, [isAuthenticated, existingEvent, reset])

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      if (!file.type.startsWith("image/")) {
        addToast("يجب أن يكون الملف صورة", "error")
        return
      }
      if (file.size > 10 * 1024 * 1024) {
        addToast("حجم الصورة يجب أن يكون أقل من 10 ميجابايت", "error")
        return
      }
      setCoverImage(file)
      setCoverPreview(URL.createObjectURL(file))
    }
  }

  const removeCover = () => {
    setCoverImage(null)
    setCoverPreview(null)
    const input = document.getElementById("coverImage") as HTMLInputElement
    if (input) input.value = ""
  }

  const onSubmit = async (data: EventFormData) => {
    setIsSubmitting(true)
    try {
      const formData = new FormData()
      formData.append("title", data.title)
      formData.append("description", data.description)
      formData.append("summary", data.summary || "")
      formData.append("facultyId", data.facultyId)
      formData.append("categoryId", data.categoryId)
      formData.append("organizer", data.organizer || "")
      formData.append("format", data.format)
      formData.append("startAt", data.startAt)
      formData.append("endAt", data.endAt)
      formData.append("venue", data.venue || "")
      formData.append("onlineUrl", data.onlineUrl || "")
      formData.append("registrationUrl", data.registrationUrl || "")
      formData.append("status", data.status)
      if (coverImage) {
        formData.append("coverImage", coverImage)
      }

      const response = await fetch(`/api/admin/events/${eventId}`, {
        method: "PATCH",
        body: formData,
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
                <select
                  id="facultyId"
                  {...register("facultyId")}
                  className={cn(
                    "w-full h-10 pr-3 pl-8 rounded-lg bg-surface-page border focus:border-primary focus:ring-2 focus:ring-primary/20 text-on-surface font-body-md text-body-md appearance-none cursor-pointer",
                    errors.facultyId && "border-error"
                  )}
                >
                  <option value="">اختر الكلية</option>
                  <option value="medicine">كلية الطب البشري</option>
                  <option value="nursing">كلية التمريض</option>
                  <option value="veterinary-medicine">كلية طب بيطري</option>
                  <option value="science">كلية علوم</option>
                  <option value="engineering">كلية الهندسة</option>
                  <option value="energy-engineering">كلية هندسة الطاقة</option>
                  <option value="fisheries-and-aquaculture-technology">كلية تكنولوجيا المصايد والأسماك</option>
                  <option value="agriculture-and-natural-resources">كلية الزراعة والموارد الطبيعية</option>
                  <option value="education">كلية التربية</option>
                  <option value="arts">كلية الآداب</option>
                  <option value="languages">كلية الألسن</option>
                  <option value="law">كلية الحقوق</option>
                  <option value="commerce">كلية التجارة</option>
                  <option value="archaeology">كلية الآثار</option>
                  <option value="scholar">كلية دار العلوم</option>
                  <option value="physical-education">كلية التربية الرياضية</option>
                  <option value="special-education">كلية التربية النوعية</option>
                  <option value="social-service">كلية الخدمة الاجتماعية</option>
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
                  <option value="conference">مؤتمر</option>
                  <option value="workshop">ورشة عمل</option>
                  <option value="seminar">ندوة</option>
                  <option value="hackathon">هاكاثون</option>
                  <option value="social-event">حدث اجتماعي</option>
                  <option value="cultural-event">حدث ثقافي</option>
                  <option value="academic-event">حدث أكاديمي</option>
                  <option value="sports-event">حدث رياضي</option>
                  <option value="online-event">حدث أونلاين</option>
                  <option value="offline-event">حدث حضوري</option>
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
                      <button
                        type="button"
                        onClick={removeCover}
                        className="absolute top-2 left-2 p-1.5 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
                        aria-label="إزالة الصورة"
                      >
                        <span className="material-symbols-outlined text-[18px]">close</span>
                      </button>
                    </>
                  ) : (
                    <label className="w-full h-full cursor-pointer flex flex-col items-center justify-center gap-2 text-center p-4">
                      <span className="material-symbols-outlined text-4xl text-text-secondary">cloud_upload</span>
                      <span className="text-sm text-text-secondary">اضغط أو اسحب الصورة هنا</span>
                      <span className="text-xs text-text-secondary/70">JPG, PNG, WebP - بحد أقصى 10 ميجابايت</span>
                    </label>
                  )}
                  <input
                    id="coverImage"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleCoverChange}
                    className="hidden"
                    style={{ display: "none" }}
                  />
                </div>
                <div className="flex flex-col gap-2">
                  {coverImage && (
                    <div className="flex items-center gap-2 text-sm text-success bg-success/10 px-3 py-1.5 rounded-lg">
                      <span className="material-symbols-outlined text-[16px]">check_circle</span>
                      <span>{coverImage.name}</span>
                      <span className="text-text-secondary">({(coverImage.size / 1024 / 1024).toFixed(2)} MB)</span>
                    </div>
                  )}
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
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    {...register("status")}
                    value="PUBLISHED"
                    className="w-4 h-4 text-primary border-border-default focus:ring-primary"
                  />
                  <span className="text-sm font-medium">منشور</span>
                </label>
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