declare const describe: any
declare const it: any
declare const expect: any

import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import PublicEventFilterControls from '@/features/public/ui/PublicEventFilterControls'
import { parsePublicEventFilters } from '@/server/public-events/filters'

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
})
