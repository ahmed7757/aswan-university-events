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
  fetchEvents: (page: number, filters?: Partial<EventFilter>) => Promise<void>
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

export const useEventsStore = create<EventsStore>()((set, get) => ({
  ...initialState,

  setEvents: (events: Event[], pagination: PaginatedEvents['pagination']) => set({ events, pagination, isLoading: false, error: null }),
  setFilters: (filters: Partial<EventFilter>) => set((state: EventsStore) => ({ filters: { ...state.filters, ...filters } })),
  setViewMode: (viewMode: 'grid' | 'list') => set({ viewMode }),
  setLoading: (isLoading: boolean) => set({ isLoading }),
  setError: (error: string | null) => set({ error, isLoading: false }),
  reset: () => set(initialState),
  fetchEvents: async (page: number, filters?: Partial<EventFilter>) => {
    set({ isLoading: true, error: null })
    try {
      const params = new URLSearchParams()
      params.set("page", page.toString())
      params.set("pageSize", "10")

      const currentFilters = { ...get().filters, ...filters }
      Object.entries(currentFilters).forEach(([key, value]) => {
        if (value) {
          params.set(key, String(value))
        }
      })

      const response = await fetch(`/api/admin/events?${params.toString()}`)
      if (!response.ok) {
        throw new Error("Failed to fetch events")
      }

      const data = await response.json()
      set({ events: data.events, pagination: data.pagination, isLoading: false, error: null })
    } catch (err) {
      set({ error: err instanceof Error ? err.message : "Failed to fetch events", isLoading: false })
    }
  },
}))