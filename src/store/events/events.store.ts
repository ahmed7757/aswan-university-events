import { create } from 'zustand'
import { Event, EventFilter, PaginatedEvents } from '@/features/events/types/event.types'

interface EventsState {
  events: Event[]
  pagination: PaginatedEvents['pagination'] | null
  filters: EventFilter
  viewMode: 'grid' | 'list'
  isLoading: boolean
  error: string | null
}

interface EventsActions {
  setEvents: (events: Event[], pagination: PaginatedEvents['pagination']) => void
  setFilters: (filters: Partial<EventFilter>) => void
  setViewMode: (mode: 'grid' | 'list') => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  reset: () => void
}

type EventsStore = EventsState & EventsActions

const initialState: EventsState = {
  events: [],
  pagination: null,
  filters: {},
  viewMode: 'grid',
  isLoading: false,
  error: null,
}

export const useEventsStore = create<EventsStore>()((set: (partial: Partial<EventsStore> | ((state: EventsStore) => Partial<EventsStore>)) => void) => ({
  ...initialState,

  setEvents: (events: Event[], pagination: PaginatedEvents['pagination']) => set({ events, pagination, isLoading: false, error: null }),
  setFilters: (filters: Partial<EventFilter>) => set((state: EventsStore) => ({ filters: { ...state.filters, ...filters } })),
  setViewMode: (viewMode: 'grid' | 'list') => set({ viewMode }),
  setLoading: (isLoading: boolean) => set({ isLoading }),
  setError: (error: string | null) => set({ error, isLoading: false }),
  reset: () => set(initialState),
}))