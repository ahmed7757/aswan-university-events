import type { Prisma } from '@prisma/client'

export const PUBLIC_PAGE_SIZE = 12
export const publicSortValues = ['startAt_ASC', 'startAt_DESC', 'title_ASC', 'title_DESC'] as const
export const publicScopeValues = ['upcoming', 'past', 'all'] as const

export type PublicScope = (typeof publicScopeValues)[number]
export type PublicSort = (typeof publicSortValues)[number]

export interface PublicEventFilters {
  q: string
  faculty: string
  domain: string
  scope: PublicScope
  page: number
  sort: PublicSort
}

function firstValue(params: URLSearchParams, key: string) {
  return params.getAll(key)[0]?.trim() || ''
}

export function parsePublicEventFilters(params: URLSearchParams): PublicEventFilters {
  const rawPage = Number.parseInt(firstValue(params, 'page'), 10)
  const rawScope = firstValue(params, 'scope')
  const rawSort = firstValue(params, 'sort')

  return {
    q: firstValue(params, 'q').slice(0, 100),
    faculty: firstValue(params, 'faculty').slice(0, 100),
    domain: firstValue(params, 'domain').slice(0, 100),
    scope: (publicScopeValues as readonly string[]).includes(rawScope) ? rawScope as PublicScope : 'upcoming',
    page: Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1,
    sort: (publicSortValues as readonly string[]).includes(rawSort) ? rawSort as PublicSort : 'startAt_ASC',
  }
}

export function buildPublicEventWhere(filters: PublicEventFilters, now: Date): Prisma.EventWhereInput {
  const conditions: Prisma.EventWhereInput[] = [{ status: 'PUBLISHED' }]

  if (filters.q) {
    conditions.push({ OR: [
      { title: { contains: filters.q, mode: 'insensitive' } },
      { summary: { contains: filters.q, mode: 'insensitive' } },
    ] })
  }
  if (filters.faculty) conditions.push({ faculty: { slug: filters.faculty } })
  if (filters.domain) conditions.push({ category: { slug: filters.domain } })
  if (filters.scope === 'upcoming') conditions.push({ endAt: { gte: now } })
  if (filters.scope === 'past') conditions.push({ endAt: { lt: now } })

  return { AND: conditions }
}

/**
 * The listing defaults to upcoming events, but when none are upcoming the
 * page used to render empty even though published events exist (e.g. every
 * event ended yesterday). In that case — and only when the visitor did not
 * explicitly choose a scope — fall back to all published events, latest
 * first, so the page (and homepage search) always shows real events.
 * An explicit `scope=upcoming` choice is always respected.
 */
export function resolvePublicEventFilters(
  filters: PublicEventFilters,
  matchingCount: number,
  scopeExplicit: boolean,
): { filters: PublicEventFilters; fellBackToAll: boolean } {
  if (filters.scope !== 'upcoming' || scopeExplicit || matchingCount > 0) {
    return { filters, fellBackToAll: false }
  }
  return {
    filters: {
      ...filters,
      scope: 'all',
      page: 1,
      sort: filters.sort === 'startAt_ASC' ? 'startAt_DESC' : filters.sort,
    },
    fellBackToAll: true,
  }
}

export function buildPublicEventOrderBy(filters: PublicEventFilters): Prisma.EventOrderByWithRelationInput[] {
  switch (filters.sort) {
    case 'startAt_DESC': return [{ startAt: 'desc' }, { id: 'desc' }]
    case 'title_ASC': return [{ title: 'asc' }, { id: 'asc' }]
    case 'title_DESC': return [{ title: 'desc' }, { id: 'desc' }]
    default: return [{ startAt: 'asc' }, { id: 'asc' }]
  }
}
