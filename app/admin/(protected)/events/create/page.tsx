"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { cn, formatDateForDisplay, getEventStatusFromDate } from "@/lib/utils"
import { eventCreateSchema, type EventFormData } from "@/lib/validation/schemas"
import { useAuthStore } from "@/store/auth/auth.store"
import { useUIStore } from "@/store/ui/ui.store"

export default function CreateEventPage() {
  const router = useRouter()
  const { isAuthenticated } = useAuthStore()
  const { addToast } = useUIStore()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [coverImage, setCoverImage] = useState<File | null>(null)
  const [coverPreview, setCoverPreview] = useState<string | null>(null)
  const coverPreviewUrlRef = useRef<string | null>(null)
  const [coverReceipt, setCoverReceipt] = useState<string | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [faculty, setFaculty] = useState<{ id: string; name: string } | null>(null)
  const [categories, setCategories] = useState<Array<{ id: string; name: string }>>([])
  const [isLoadingOptions, setIsLoadingOptions] = useState(true)
  const [optionsError, setOptionsError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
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

    async function fetchOptions() {
      setIsLoadingOptions(true)
      setOptionsError(null)

      try {
        const response = await fetch("/api/admin/event-options", {
          cache: "no-store",
          signal: controller.signal,
        })

        if (!response.ok) {
          throw new Error("تعذر تحميل بيانات النموذج")
        }

        const data = await response.json() as {
          faculty: { id: string; name: string }
          categories: Array<{ id: string; name: string }>
        }
        setFaculty(data.faculty)
        setValue("facultyId", data.faculty.id, { shouldValidate: true })
        setCategories(data.categories)
      } catch (error) {
        if (!(error instanceof DOMException && error.name === "AbortError")) {
          setOptionsError(error instanceof Error ? error.message : "تعذر تحميل بيانات النموذج")
        }
      } finally {
        if (!controller.signal.aborted) {
          setIsLoadingOptions(false)
        }
      }
    }

    void fetchOptions()

    return () => controller.abort()
  }, [isAuthenticated, router])

  const handleCoverFile = (file: File | undefined) => {
    if (!file) return

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      const message = "يجب أن تكون الصورة بصيغة JPEG أو PNG أو WebP"
      setUploadError(message)
      addToast(message, "error")
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      const message = "حجم الصورة يجب أن يكون أقل من 5 ميجابايت"
      setUploadError(message)
      addToast(message, "error")
      return
    }

    if (coverPreviewUrlRef.current) {
      URL.revokeObjectURL(coverPreviewUrlRef.current)
    }

    const previewUrl = URL.createObjectURL(file)
    coverPreviewUrlRef.current = previewUrl
    setCoverImage(file)
    setCoverReceipt(null)
    setUploadError(null)
    setCoverPreview(previewUrl)
  }

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    handleCoverFile(e.target.files?.[0])
  }

  const handleCoverDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault()
    handleCoverFile(e.dataTransfer.files?.[0])
  }

  const removeCover = () => {
    if (coverPreviewUrlRef.current) {
      URL.revokeObjectURL(coverPreviewUrlRef.current)
      coverPreviewUrlRef.current = null
    }
    setCoverImage(null)
    setCoverReceipt(null)
    setUploadError(null)
    setCoverPreview(null)
    const input = document.getElementById("coverImage") as HTMLInputElement
    if (input) input.value = ""
  }

  useEffect(() => {
    return () => {
      if (coverPreviewUrlRef.current) {
        URL.revokeObjectURL(coverPreviewUrlRef.current)
      }
    }
  }, [])

  const onSubmit = async (data: EventFormData) => {
    if (categories.length === 0) {
      addToast("لا توجد فئات متاحة لإنشاء الفعالية", "error")
      return
    }

    if (!coverImage) {
      addToast("رفع الصورة الرئيسية سيكون متاحاً في الخطوة التالية", "error")
      return
    }

    setIsSubmitting(true)
    try {
      let receipt = coverReceipt

      if (!receipt) {
        setIsUploading(true)
        setUploadError(null)
        const uploadData = new FormData()
        uploadData.append("file", coverImage)
        const uploadResponse = await fetch("/api/admin/uploads/cover", {
          method: "POST",
          body: uploadData,
        })

        if (!uploadResponse.ok) {
          const error = await uploadResponse.json()
          throw new Error(error.error?.message || "تعذر رفع الصورة")
        }

        const uploadResult = await uploadResponse.json() as { receipt: string }
        receipt = uploadResult.receipt
        setCoverReceipt(receipt)
      }

      const response = await fetch("/api/admin/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...data,
          facultyId: faculty?.id || data.facultyId,
          summary: data.summary || undefined,
          organizer: data.organizer || undefined,
          venue: data.venue || undefined,
          onlineUrl: data.onlineUrl || undefined,
          registrationUrl: data.registrationUrl || undefined,
          coverReceipt: receipt,
          status: "DRAFT",
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error?.message || "فشل في إنشاء الفعالية")
      }

      const event = await response.json()
      addToast("تم إنشاء الفعالية بنجاح", "success")
      router.push(`/admin/events/${event.id}/preview`)
    } catch (error) {
      setUploadError(error instanceof Error ? error.message : "تعذر رفع الصورة")
      addToast(error instanceof Error ? error.message : "حدث خطأ أثناء الإنشاء", "error")
    } finally {
      setIsUploading(false)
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

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-border-default shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/admin" className="flex items-center gap-2 text-primary font-bold text-lg">
              <span className="material-symbols-outlined text-[20px]">dashboard</span>
              لوحة التحكم
            </Link>
            <span className="text-text-secondary text-sm">/ إنشاء حدث جديد</span>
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
            <h1 className="text-3xl font-bold text-gray-900 mb-2">إنشاء حدث جديد</h1>
            <p className="text-text-secondary">املأ النموذج أدناه لإنشاء فعالية جديدة</p>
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
                  value={faculty?.id || ""}
                  disabled
                  className={cn(
                    "w-full h-10 pr-3 pl-8 rounded-lg bg-surface-page border focus:border-primary focus:ring-2 focus:ring-primary/20 text-on-surface font-body-md text-body-md appearance-none cursor-pointer",
                    errors.facultyId && "border-error"
                  )}
                >
                  <option value={faculty?.id || ""}>{faculty?.name || "جارٍ تحميل الكلية..."}</option>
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
            {isLoadingOptions && <p className="text-sm text-text-secondary">جارٍ تحميل الكلية والفئات...</p>}
            {optionsError && <p className="text-sm text-error">{optionsError}</p>}
            {!isLoadingOptions && categories.length === 0 && !optionsError && (
              <p className="text-sm text-error">لا توجد فئات متاحة. لا يمكن حفظ الفعالية حالياً.</p>
            )}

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
                    <label
                      htmlFor="coverImage"
                      role="button"
                      tabIndex={0}
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={handleCoverDrop}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault()
                          document.getElementById("coverImage")?.click()
                        }
                      }}
                      className="w-full h-full cursor-pointer flex flex-col items-center justify-center gap-2 text-center p-4"
                    >
                      <span className="material-symbols-outlined text-4xl text-text-secondary">cloud_upload</span>
                      <span className="text-sm text-text-secondary">اضغط أو اسحب الصورة هنا</span>
                      <span className="text-xs text-text-secondary/70">JPG, PNG, WebP - بحد أقصى 5 ميجابايت</span>
                    </label>
                  )}
                  <input
                    id="coverImage"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleCoverChange}
                    className="sr-only"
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
                  {uploadError && <p className="text-sm text-error">{uploadError}</p>}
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
                  <span className="text-sm font-medium text-text-secondary">سيتم حفظها كمسودة دائماً</span>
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
                disabled={isSubmitting || isUploading || isLoadingOptions || categories.length === 0 || !!optionsError || !coverImage}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-lg bg-primary-container text-white font-semibold hover:bg-brand-primary-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUploading ? (
                  <>
                    <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                    جاري رفع الصورة...
                  </>
                ) : isSubmitting ? (
                  <>
                    <span className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></span>
                    جاري الحفظ...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-[18px]">save</span>
                    حفظ الفعالية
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
