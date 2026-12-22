import { redirect } from "next/navigation"
import { loadEventOptions } from "@/server/admin/event-options"
import { AuthError, requireActor } from "@/server/auth/actor"
import { CreateEventForm } from "./create-event-form"

export default async function CreateEventPage() {
  let faculty: { id: string; name: string; slug: string } | null = null
  let categories: Array<{ id: string; name: string; slug: string }> = []
  let optionsError: string | null = null

  try {
    const actor = await requireActor(["FACULTY_OFFICER"])
    ;({ faculty, categories } = await loadEventOptions(actor))
  } catch (error) {
    if (error instanceof AuthError && error.status === 401) {
      redirect("/admin/login")
    }

    if (error instanceof AuthError && error.status === 403) {
      optionsError = "تعذر تحميل بيانات النموذج"
    } else {
      throw error
    }
  }

  return (
    <CreateEventForm
      faculty={faculty}
      categories={categories}
      optionsError={optionsError}
    />
  )
}
