import { buttonClassName } from "@/features/ui/Button";
import Link from "next/link"
import { redirect } from "next/navigation"
import { loadAdminEventForActor } from "@/server/admin/admin-event"
import { loadEventOptions } from "@/server/admin/event-options"
import { AuthError, requireActor } from "@/server/auth/actor"
import { EditEventForm } from "./edit-event-form"

export default async function EditEventPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  let event: Awaited<ReturnType<typeof loadAdminEventForActor>> = null
  let options: Awaited<ReturnType<typeof loadEventOptions>> | null = null

  try {
    const actor = await requireActor(["PLATFORM_ADMIN", "FACULTY_OFFICER"])
    ;[event, options] = await Promise.all([
      loadAdminEventForActor(actor, id),
      loadEventOptions(actor),
    ])
  } catch (error) {
    if (error instanceof AuthError && error.status === 401) {
      redirect("/admin/login")
    }

    if (!(error instanceof AuthError && error.status === 403)) {
      throw error
    }
  }

  if (!event || !options) {
    return (
      <div className="min-h-screen bg-surface-page flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-headline-md font-bold text-on-surface mb-3 text-balance">تعذر تحميل الفعالية</h1>
          <p className="text-text-secondary mb-6">الفعالية غير موجودة أو غير متاحة للتعديل</p>
          <Link href="/admin/events" className={buttonClassName({ size: "lg" })}>
            العودة إلى القائمة
          </Link>
        </div>
      </div>
    )
  }

  return (
    <EditEventForm
      event={event}
      faculty={options.faculty}
      categories={options.categories}
      fields={options.fields}
    />
  )
}
