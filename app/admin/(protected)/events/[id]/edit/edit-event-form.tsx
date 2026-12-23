"use client"

import { EventForm, type EventFormProps } from "@/features/admin/ui/EventForm"

type EditEventFormProps = Omit<Extract<EventFormProps, { mode: "edit" }>, "mode">

/** Thin wrapper: edit configuration of the shared EventForm (P2-14). */
export function EditEventForm(props: EditEventFormProps) {
  return <EventForm mode="edit" {...props} />
}
