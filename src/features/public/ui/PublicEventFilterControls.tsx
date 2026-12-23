'use client'

import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import Icon from '@/features/ui/Icon'
import { publicScopeValues, publicSortValues, type PublicEventFilters } from '@/server/public-events/filters'

type FilterOption = {
  name: string
  slug: string
}

/**
 * The four native selects behind a «الفلاتر» toggle on phones.
 *
 * A checkbox + label pair drives the panel with pure CSS, so it opens with
 * no JavaScript and the GET form still submits all four fields either way.
 * (A closed <details> cannot do this job: browsers do not paint its
 * content at any width, so the panel could never be forced visible from
 * `md` up without JavaScript.) Below `md` the panel drops down over the
 * results (the form is its containing block); from `md` up the toggle is
 * hidden and the selects are always visible in flow. There is exactly one
 * set of selects, so no field name or id is ever duplicated in the form.
 *
 * `appliedFilters` carries what the visitor actually asked for and is what
 * the selects display, so the form state always matches the URL: an
 * untouched page shows the form defaults (upcoming / soonest first) even
 * when the listing fell back to all / latest first, the badge counts only
 * applied values, and changing one select auto-submits the plain GET form
 * (progressive enhancement — with JavaScript off the same fields submit
 * via the search button, same field names either way).
 */
export default function PublicEventFilterControls({
  filters: _resolvedFilters,
  appliedFilters = _resolvedFilters,
  faculties,
  categories,
}: {
  filters: PublicEventFilters
  appliedFilters?: PublicEventFilters
  faculties: FilterOption[]
  categories: FilterOption[]
}) {
  const activeCount =
    (appliedFilters.faculty ? 1 : 0) +
    (appliedFilters.domain ? 1 : 0) +
    (appliedFilters.scope !== 'upcoming' ? 1 : 0) +
    (appliedFilters.sort !== 'startAt_ASC' ? 1 : 0)

  return (
    <div className="shrink-0 md:col-span-2">
      <input id="events-filters-toggle" type="checkbox" className="peer sr-only md:hidden" />
      <label
        htmlFor="events-filters-toggle"
        className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-border-default bg-surface-page px-4 text-sm font-semibold text-on-surface peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-primary peer-checked:[&>[data-filter-badge]]:hidden peer-checked:[&>svg]:rotate-180 md:hidden"
      >
        الفلاتر
        {activeCount > 0 && (
          <span data-filter-badge className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-primary-container px-1.5 text-xs font-bold tabular-nums text-on-primary">
            {activeCount}
          </span>
        )}
        <Icon icon={ChevronDown} size={16} className="transition-transform" />
      </label>
      <div className="absolute inset-x-0 top-full z-30 mt-2 hidden grid-cols-1 gap-4 rounded-2xl border border-border-default bg-surface-card p-5 shadow-lg peer-checked:grid md:static md:mt-4 md:grid md:grid-cols-2 md:rounded-none md:border-0 md:p-0 md:shadow-none lg:grid-cols-4">
        <div>
          <label htmlFor="events-filter-faculty" className="mb-2 block text-sm font-medium text-on-surface-variant">الكلية</label>
          <select id="events-filter-faculty" name="faculty" defaultValue={appliedFilters.faculty} onChange={(event) => event.currentTarget.form?.requestSubmit()} className="h-11 w-full rounded-lg border border-border-default bg-surface-page px-3">
            <option value="">جميع الكليات والمعاهد</option>
            {faculties.map((faculty) => <option key={faculty.slug} value={faculty.slug}>{faculty.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="events-filter-domain" className="mb-2 block text-sm font-medium text-on-surface-variant">المجال</label>
          <select id="events-filter-domain" name="domain" defaultValue={appliedFilters.domain} onChange={(event) => event.currentTarget.form?.requestSubmit()} className="h-11 w-full rounded-lg border border-border-default bg-surface-page px-3">
            <option value="">كل المجالات</option>
            {categories.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="events-filter-scope" className="mb-2 block text-sm font-medium text-on-surface-variant">الفترة</label>
          <select id="events-filter-scope" name="scope" defaultValue={appliedFilters.scope} onChange={(event) => event.currentTarget.form?.requestSubmit()} className="h-11 w-full rounded-lg border border-border-default bg-surface-page px-3">
            {publicScopeValues.map((scope) => <option key={scope} value={scope}>{scope === 'upcoming' ? 'القادمة' : scope === 'past' ? 'السابقة' : 'الكل'}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="events-filter-sort" className="mb-2 block text-sm font-medium text-on-surface-variant">الترتيب</label>
          <select id="events-filter-sort" name="sort" defaultValue={appliedFilters.sort} onChange={(event) => event.currentTarget.form?.requestSubmit()} className="h-11 w-full rounded-lg border border-border-default bg-surface-page px-3">
            {publicSortValues.map((sort) => <option key={sort} value={sort}>{sort === 'title_ASC' ? 'العنوان تصاعديًا' : sort === 'title_DESC' ? 'العنوان تنازليًا' : sort === 'startAt_DESC' ? 'الأحدث أولًا' : 'الأقرب أولًا'}</option>)}
          </select>
        </div>
        <div className="md:col-span-2 lg:col-span-4">
          <Link href="/events" className="inline-flex min-h-11 items-center text-sm font-medium text-text-secondary underline-offset-4 hover:text-primary hover:underline">
            مسح الكل
          </Link>
        </div>
      </div>
    </div>
  )
}
