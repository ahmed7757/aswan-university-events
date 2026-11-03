"use client"

import { useState, useEffect } from 'react'
import { Event } from '../types/event.types'
import { EventCard } from './EventCard'
import { cn } from '@/lib/utils'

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
  const [events, setEvents] = useState<Event[]>(initialEvents)
  const [pagination, setPagination] = useState(initialPagination)
  const [isLoading, setIsLoading] = useState(false)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  const fetchEvents = async (page: number, filters: Record<string, any> = {}) => {
    setIsLoading(true)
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
      if (response.ok) {
        const data = await response.json()
        setEvents(data.events)
        setPagination(data.pagination)
      }
    } catch (error) {
      console.error('Error fetching events:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleFilterChange = (filters: Record<string, any>) => {
    fetchEvents(1, filters)
  }

  const handlePageChange = (page: number) => {
    fetchEvents(page)
  }

  return (
    <div className={cn('space-y-6', className)}>
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-900">جميع الأحداث</h2>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setViewMode('grid')}
            className={cn(
              'p-2 rounded-lg transition-colors',
              viewMode === 'grid' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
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
              viewMode === 'list' ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'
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
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      ) : (
        <>
          <div className={cn('grid gap-6', viewMode === 'grid' ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1')}>\n            {events.map((event) => (\n              <EventCard\n                key={event.id}\n                event={event}\n                viewMode={viewMode}\n              />\n            ))}\n          </div>\n
          {pagination.totalPages > 1 && (\n            <div className="flex justify-center mt-8">\n              <nav className="flex items-center space-x-2">\n                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map((page) => (\n                  <button\n                    key={page}\n                    onClick={() => handlePageChange(page)}\n                    className={cn(\n                      'px-4 py-2 rounded-lg transition-colors',\n                      page === pagination.page\n                        ? 'bg-blue-600 text-white'\n                        : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-300'\n                    )}\n                  >\n                    {page}\n                  </button>\n                ))}\n              </nav>\n            </div>\n          )}\n        </>\n      )}\n    </div>\n  )\n}