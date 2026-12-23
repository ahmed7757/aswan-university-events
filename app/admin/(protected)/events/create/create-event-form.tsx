"use client"

import { EventForm, type EventFormProps } from "@/features/admin/ui/EventForm"

type CreateEventFormProps = Omit<Extract<EventFormProps, { mode: "create" }>, "mode">

/** Thin wrapper: create configuration of the shared EventForm (P2-14). */
export function CreateEventForm(props: CreateEventFormProps) {
  return <EventForm mode="create" {...props} />
}
