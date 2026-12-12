// Event types and interfaces for Aswan University Events Platform

// Faculty type
export interface Faculty {
  id: string
  name: string
  slug: string
  createdAt: Date
  updatedAt: Date
}

// Category type
export interface Category {
  id: string
  name: string
  slug: string
  createdAt: Date
  updatedAt: Date
}

// Event image type
export interface EventImage {
  id: string
  eventId: string
  url: string
  publicId: string
  altText?: string
  sortOrder: number
  createdAt: Date
}

// Admin type
export interface Admin {
  id: string
  email: string
  name: string
  passwordHash: string
  lastLoginAt?: Date
  createdAt: Date
  updatedAt: Date
}

// Event status enum
export type EventStatus = 'DRAFT' | 'PENDING' | 'PUBLISHED' | 'REJECTED'

// Event format enum
export type EventFormat = 'IN_PERSON' | 'ONLINE'

// Event type
export interface Event {
  id: string
  title: string
  description: string
  slug: string
  startAt: Date | string
  endAt: Date | string
  format: EventFormat
  venue?: string
  onlineUrl?: string
  organizer?: string
  summary?: string
  facultyId: string
  categoryId: string
  coverImageUrl: string
  coverImagePublicId: string
  registrationUrl?: string
  duration?: number | string
  status: EventStatus
  createdAt: Date | string
  updatedAt: Date | string
  publishedAt?: Date | string
  reviewNote?: string | null

  // Relations
  faculty: Faculty
  category: Category
  images: EventImage[]
  createdByAdmin?: Admin
  updatedByAdmin?: Admin
}

// Event form data
export type EventFormData = Omit<CreateEventInput, 'createdByAdminId'>

// Event creation input type
export interface CreateEventInput {
  title: string
  description: string
  summary?: string
  facultyId: string
  categoryId: string
  organizer?: string
  format: EventFormat
  startAt: string | Date
  endAt: string | Date
  venue?: string
  onlineUrl?: string
  coverImageUrl: string
  coverImagePublicId: string
  registrationUrl?: string
  status?: EventStatus
  createdByAdminId: string
}

// Event update input type
export interface UpdateEventInput {
  title?: string
  description?: string
  summary?: string
  facultyId?: string
  categoryId?: string
  organizer?: string
  format?: EventFormat
  startAt?: string | Date
  endAt?: string | Date
  venue?: string
  onlineUrl?: string
  coverImageUrl?: string
  coverImagePublicId?: string
  registrationUrl?: string
  status?: EventStatus
  updatedByAdminId: string
}

// Event filter type
export interface EventFilter {
  title?: string
  faculty?: string
  category?: string
  status?: EventStatus
  startDate?: string
  endDate?: string
  page?: string
  pageSize?: string
  sort?: string
}

// Paginated events result
export interface PaginatedEvents {
  events: Event[]
  pagination: {
    page: number
    pageSize: number
    totalCount: number
    totalPages: number
  }
}

// Event stats type
export interface EventStats {
  totalEvents: number
  publishedEvents: number
  draftEvents: number
  totalAdmins: number
  totalFaculties: number
  totalCategories: number
}

// Validation error type
export interface ValidationError {
  field: string
  message: string
}

// API response types
export interface ApiResponse<T> {
  success: boolean
  data?: T
  error?: string
  message?: string
  pagination?: {
    page: number
    pageSize: number
    totalCount: number
    totalPages: number
  }
}
