
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import PublicEventFilterControls from '@/features/public/ui/PublicEventFilterControls'
import { parsePublicEventFilters, resolvePublicEventFilters } from '@/server/public-events/filters'

describe('public event filter accessibility', () => {
  it('renders discoverable labels for all four filters', () => {
    const markup = renderToStaticMarkup(createElement(PublicEventFilterControls, {
      filters: parsePublicEventFilters(new URLSearchParams()),
      faculties: [],
      categories: [],
    }))

    for (const [id, label] of [
      ['events-filter-faculty', 'الكلية'],
      ['events-filter-domain', 'المجال'],
      ['events-filter-scope', 'الفترة'],
      ['events-filter-sort', 'الترتيب'],
    ]) {
      expect(markup).toMatch(new RegExp(`<label[^>]*for="${id}"[^>]*>${label}</label>`))
      expect(markup).toContain(`id="${id}"`)
    }
  })

  it('keeps one set of fields outside any details element, visible from md up', () => {
    const markup = renderToStaticMarkup(createElement(PublicEventFilterControls, {
      filters: parsePublicEventFilters(new URLSearchParams()),
      faculties: [],
      categories: [],
    }))

    // A closed <details> never paints its content, so the panel must not
    // live inside one; the checkbox toggle drives it below md instead.
    expect(markup).not.toContain('<details')
    expect(markup).toContain('id="events-filters-toggle"')
    expect(markup).toContain('peer-checked:grid')
    expect(markup).toContain('md:grid')
    for (const name of ['faculty', 'domain', 'scope', 'sort']) {
      expect(markup.match(new RegExp(`name="${name}"`, 'g'))).toHaveLength(1)
    }
    expect(markup).toContain('مسح الكل')
  })

  it('counts only applied filters, not the resolved fallback defaults', () => {
    const untouched = parsePublicEventFilters(new URLSearchParams())
    const resolvedFallback = { ...untouched, scope: 'all' as const, sort: 'startAt_DESC' as const }

    const firstLoad = renderToStaticMarkup(createElement(PublicEventFilterControls, {
      filters: resolvedFallback,
      appliedFilters: untouched,
      faculties: [],
      categories: [],
    }))
    expect(firstLoad).not.toMatch(/<span data-filter-badge/)

    const oneFilter = renderToStaticMarkup(createElement(PublicEventFilterControls, {
      filters: { ...resolvedFallback, faculty: 'education' },
      appliedFilters: parsePublicEventFilters(new URLSearchParams('faculty=education')),
      faculties: [],
      categories: [],
    }))
    expect(oneFilter).toMatch(/data-filter-badge[^>]*>1<\/span>/)
  })

  it('shows applied defaults in the selects so auto-submit keeps the badge honest', () => {
    const untouched = parsePublicEventFilters(new URLSearchParams())
    const resolvedFallback = { ...untouched, scope: 'all' as const, sort: 'startAt_DESC' as const }
    const markup = renderToStaticMarkup(createElement(PublicEventFilterControls, {
      filters: resolvedFallback,
      appliedFilters: untouched,
      faculties: [],
      categories: [],
    }))
    // Selects reflect the URL (form defaults), not the resolved fallback,
    // so changing one filter submits scope=upcoming/sort=startAt_ASC and
    // only the chosen filter counts toward the badge.
    expect(markup).toMatch(/<option value="upcoming" selected/)
    expect(markup).toMatch(/<option value="startAt_ASC" selected/)
  })

  it('fallback respects an explicitly chosen faculty/domain/search', () => {
    const chosen = parsePublicEventFilters(new URLSearchParams('faculty=education&domain=awareness&q=workshop'))
    const resolved = resolvePublicEventFilters(chosen, 0, false)
    expect(resolved.fellBackToAll).toBe(true)
    expect(resolved.filters).toMatchObject({
      faculty: 'education',
      domain: 'awareness',
      q: 'workshop',
      scope: 'all',
    })
  })

  it('search with explicit upcoming scope falls back to all periods on no match', () => {
    const chosen = parsePublicEventFilters(new URLSearchParams('q=workshop&scope=upcoming'))
    const resolved = resolvePublicEventFilters(chosen, 0, true)
    expect(resolved.fellBackToAll).toBe(true)
    expect(resolved.filters.scope).toBe('all')
    const browsing = parsePublicEventFilters(new URLSearchParams('scope=upcoming'))
    expect(resolvePublicEventFilters(browsing, 0, true).fellBackToAll).toBe(false)
  })
})
