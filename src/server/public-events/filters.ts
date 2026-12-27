import { legacyDomainFieldSlugs } from '@/lib/community-fields'

export const PUBLIC_PAGE_SIZE = 12
export const publicSortValues = ['startAt_ASC', 'startAt_DESC', 'title_ASC', 'title_DESC'] as const
export const publicScopeValues = ['upcoming', 'past', 'all'] as const

export type PublicScope = (typeof publicScopeValues)[number]
export type PublicSort = (typeof publicSortValues)[number]

export interface PublicEventFilters {
  q: string
  faculty: string
  field: string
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

  // `field` is the المجال filter. The old `domain` param stays as an alias
  // (old links carry the 5 demo domain slugs, translated to their fields).
  const rawField = (firstValue(params, 'field') || firstValue(params, 'domain')).slice(0, 100)

  return {
    q: firstValue(params, 'q').slice(0, 100),
    faculty: firstValue(params, 'faculty').slice(0, 100),
    field: legacyDomainFieldSlugs[rawField] ?? rawField,
    scope: (publicScopeValues as readonly string[]).includes(rawScope) ? rawScope as PublicScope : 'upcoming',
    page: Number.isSafeInteger(rawPage) && rawPage > 0 ? rawPage : 1,
    sort: (publicSortValues as readonly string[]).includes(rawSort) ? rawSort as PublicSort : 'startAt_ASC',
  }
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
  if (filters.scope !== 'upcoming' || matchingCount > 0) {
    return { filters, fellBackToAll: false }
  }
  // An explicit upcoming scope is respected for browsing, but a search
  // query that matches nothing upcoming falls back to all periods so a
  // visible past event can always be found by its title.
  if (scopeExplicit && !filters.q) {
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
