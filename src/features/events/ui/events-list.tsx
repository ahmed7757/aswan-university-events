'use client'

import { useEffect } from 'react'
import type { Event, EventFilter } from '../types/event.types'
import EventCard from './EventCard'
import { cn } from '@/lib/utils'
import { useEventsStore } from '@/store/events/events.store'

interface EventsListProps {
  initialEvents: Event[]
  initialPagination: {
    page: number
    pageSize: number
    totalCount: number
    totalPages: number
  }
  className?: string
}

export default function EventsList({ initialEvents, initialPagination, className }: EventsListProps) {
  const { events, pagination, viewMode, isLoading, error, setEvents, setFilters, setViewMode, setLoading, setError } = useEventsStore()

  useEffect(() => {
    setEvents(initialEvents, initialPagination)
  }, [initialEvents, initialPagination, setEvents])

  const fetchEvents = async (page: number, filters: EventFilter = {}) => {
    setLoading(true)
    try {
      const searchParams = new URLSearchParams()
      searchParams.set('page', page.toString())
      searchParams.set('pageSize', '12')

      Object.entries(filters).forEach(([key, value]) => {
        if (value) {
          searchParams.set(key, value)
        }
      })

      const response = await fetch(`/api/public/events?${searchParams.toString()}`)
      if (!response.ok) {
        throw new Error('Failed to fetch events')
      }

      const data = await response.json()
      setEvents(data.events, data.pagination)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch events')
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (filters: EventFilter) => {
    setFilters(filters)
    fetchEvents(1, filters)
  }

  const handlePageChange = (page: number) => {
    fetchEvents(page)
  }

  if (error) {
    return (
      <div className={cn('space-y-6', className)}>
        <div className="bg-error-container border border-error text-error px-4 py-3 rounded-lg">
          {error}
        </div>
      </div>
    )
  }

  return (
    <div className={cn('space-y-6', className)}>
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-on-surface">جميع الأحداث</h2>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setViewMode('grid')}
            className={cn(
              'p-2 rounded-lg transition-colors',
              viewMode === 'grid' ? 'bg-primary/10 text-primary' : 'text-text-secondary hover:bg-surface-subtle'
            )}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={cn(
              'p-2 rounded-lg transition-colors',
              viewMode === 'list' ? 'bg-primary/10 text-primary' : 'text-text-secondary hover:bg-surface-subtle'
            )}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      ) : (
        <>
          <div className={cn('grid gap-6', viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1')}>
            {events.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                viewMode={viewMode}
              />
            ))}
          </div>

          {pagination && pagination.totalPages > 1 && (
            <div className="flex justify-center mt-8">
              <nav className="flex items-center space-x-2">
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => handlePageChange(page)}
                    className={cn(
                      'px-4 py-2 rounded-lg transition-colors',
                      page === pagination.page
                        ? 'bg-primary-container text-on-primary'
                        : 'bg-surface-card text-text-secondary hover:bg-surface-subtle border border-border-default'
                    )}
                  >
                    {page}
                  </button>
                ))}
              </nav>
            </div>
          )}
        </>
      )}
    </div>
  )
}