"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { PageHeading } from "@/features/admin/ui/PageHeading"
import Image from "next/image"
import { useForm, useWatch } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { cn } from "@/lib/utils"
import { eventCreateSchema, type EventFormData } from "@/lib/validation/schemas"
import { useUIStore } from "@/store/ui/ui.store"
import { CircleAlert, CircleCheck, CloudUpload, Save, X } from 'lucide-react'
import Icon from '@/features/ui/Icon'
import { Spinner } from "@/features/ui/EmptyState"
import { FieldError, RequiredMark, SelectWithChevron } from "@/features/admin/ui/FormField"


interface CreateEventFormProps {
  faculty: { id: string; name: string; slug: string } | null
  categories: Array<{ id: string; name: string; slug: string }>
  optionsError?: string | null
}

export function CreateEventForm({ faculty, categories, optionsError = null }: CreateEventFormProps) {
  const router = useRouter()
  const { addToast } = useUIStore()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [coverImage, setCoverImage] = useState<File | null>(null)
  const [coverPreview, setCoverPreview] = useState<string | null>(null)
  const coverPreviewUrlRef = useRef<string | null>(null)
  const [coverReceipt, setCoverReceipt] = useState<string | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<EventFormData>({
    resolver: zodResolver(eventCreateSchema),
    shouldFocusError: true,
    defaultValues: {
      facultyId: faculty?.id || "",
      format: "IN_PERSON",
      status: "DRAFT",
    },
  })

  const format = useWatch({ control, name: "format" })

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
      const message = "يجب رفع الصورة الرئيسية قبل الحفظ"
      setUploadError(message)
      addToast(message, "error")
      document.getElementById("coverImage")?.focus()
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

  const saveBlockedReason = optionsError
    ? "تعذر تحميل خيارات النموذج، فلا يمكن الحفظ حالياً."
    : categories.length === 0
      ? "لا توجد فئات متاحة، فلا يمكن الحفظ حالياً."
      : !coverImage
        ? "أضف الصورة الرئيسية لتتمكن من حفظ الفعالية."
        : null

  const isVenueRequired = format === "IN_PERSON"
  const isOnlineUrlRequired = format === "ONLINE"

  return (
    <>
        <div className="max-w-3xl mx-auto">
          <PageHeading title="إنشاء حدث جديد" description="املأ النموذج أدناه لإنشاء فعالية جديدة" back />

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
                  value={faculty?.id || ""}
                  disabled
                  className={cn(
                    "w-full h-11 ps-3 pe-8 rounded-lg bg-surface-page border focus:border-primary text-on-surface font-body-md text-body-md appearance-none cursor-not-allowed",
                    errors.facultyId && "border-error"
                  )}
                >
                  <option value={faculty?.id || ""}>{faculty?.name || "جارٍ تحميل الكلية..."}</option>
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
            {optionsError && <p className="text-sm text-error">{optionsError}</p>}
            {categories.length === 0 && !optionsError && (
              <p className="text-sm text-error">لا توجد فئات متاحة. لا يمكن حفظ الفعالية حالياً.</p>
            )}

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
                  <input
                    id="coverImage"
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleCoverChange}
                    aria-required="true"
                    aria-invalid={uploadError ? true : undefined}
                    aria-describedby={uploadError ? "cover-upload-error" : undefined}
                    tabIndex={coverPreview ? -1 : 0}
                    className="peer sr-only"
                  />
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
                        className="absolute top-2 end-2 inline-flex h-11 w-11 items-center justify-center rounded-full bg-scrim/50 text-on-primary hover:bg-scrim/70 transition-colors"
                        aria-label="إزالة الصورة"
                      >
                        <Icon icon={X} size={18} />
                      </button>
                    </>
                  ) : (
                    <label
                      htmlFor="coverImage"
                      onDragOver={(event) => event.preventDefault()}
                      onDrop={handleCoverDrop}
                      className="flex h-full w-full cursor-pointer flex-col items-center justify-center gap-2 p-4 text-center peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-[-2px] peer-focus-visible:outline-primary"
                    >
                      <Icon icon={CloudUpload} size={36} className="text-text-secondary" />
                      <span className="text-sm text-text-secondary">اضغط أو اسحب الصورة هنا</span>
                      <span className="text-xs text-text-secondary/70">JPG, PNG, WebP - بحد أقصى 5 ميجابايت</span>
                    </label>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  {coverImage && (
                    <div className="flex items-center gap-2 text-sm text-state-success bg-state-success/10 px-3 py-1.5 rounded-lg">
                      <Icon icon={CircleCheck} size={16} />
                      <span>{coverImage.name}</span>
                      <span className="text-text-secondary">({(coverImage.size / 1024 / 1024).toFixed(2)} MB)</span>
                    </div>
                  )}
                  <FieldError id="coverImageUrl-error" message={errors.coverImageUrl?.message} />
                  {uploadError && <p id="cover-upload-error" role="alert" className="text-sm text-error">{uploadError}</p>}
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
                <label className="-ms-2 inline-flex min-h-11 items-center gap-2 px-2 cursor-pointer">
                  <span className="text-sm font-medium text-text-secondary">سيتم حفظها كمسودة دائماً</span>
                </label>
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

            {saveBlockedReason && (
              <p id="save-blocked-reason" className="text-sm text-error">
                {saveBlockedReason}
              </p>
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
                disabled={isSubmitting || isUploading}
                aria-describedby={saveBlockedReason ? "save-blocked-reason" : undefined}
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 px-6 py-2.5 sm:w-auto sm:min-w-44 rounded-lg bg-primary-container text-on-primary font-semibold [-webkit-tap-highlight-color:transparent] transition-[background-color,transform] duration-150 ease-out hover:bg-brand-primary-hover enabled:active:scale-96 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isUploading ? (
                  <>
                    <Spinner />
                    جاري رفع الصورة...
                  </>
                ) : isSubmitting ? (
                  <>
                    <Spinner />
                    جاري الحفظ...
                  </>
                ) : (
                  <>
                    <Icon icon={Save} size={18} />
                    حفظ الفعالية
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
    </>
  )
}
