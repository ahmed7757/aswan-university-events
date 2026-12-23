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
 * A plain <details> element, so the panel opens with no JavaScript and the
 * GET form still submits all four fields either way. Below `md` the panel
 * drops down over the results (the form is its containing block); from `md`
 * up the toggle is hidden and the selects are always visible in flow, even
 * while the details element itself is closed.
 */
export default function PublicEventFilterControls({
  filters,
  faculties,
  categories,
}: {
  filters: PublicEventFilters
  faculties: FilterOption[]
  categories: FilterOption[]
}) {
  const activeCount =
    (filters.faculty ? 1 : 0) +
    (filters.domain ? 1 : 0) +
    (filters.scope !== 'upcoming' ? 1 : 0) +
    (filters.sort !== 'startAt_ASC' ? 1 : 0)

  return (
    <details className="group shrink-0 md:col-span-2">
      <summary className="inline-flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg border border-border-default bg-surface-page px-4 text-sm font-semibold text-on-surface [&::-webkit-details-marker]:hidden md:hidden">
        الفلاتر
        {activeCount > 0 && (
          <span className="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-primary-container px-1.5 text-xs font-bold tabular-nums text-on-primary group-open:hidden">
            {activeCount}
          </span>
        )}
        <Icon icon={ChevronDown} size={16} className="transition-transform group-open:rotate-180" />
      </summary>
      <div className="absolute inset-x-0 top-full z-30 mt-2 hidden grid-cols-1 group-open:grid md:grid gap-4 rounded-2xl border border-border-default bg-surface-card p-5 shadow-lg md:static md:mt-4 md:grid-cols-2 md:rounded-none md:border-0 md:p-0 md:shadow-none lg:grid-cols-4">
        <div>
          <label htmlFor="events-filter-faculty" className="mb-2 block text-sm font-medium text-on-surface-variant">الكلية</label>
          <select id="events-filter-faculty" name="faculty" defaultValue={filters.faculty} className="h-11 w-full rounded-lg border border-border-default bg-surface-page px-3">
            <option value="">جميع الكليات والمعاهد</option>
            {faculties.map((faculty) => <option key={faculty.slug} value={faculty.slug}>{faculty.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="events-filter-domain" className="mb-2 block text-sm font-medium text-on-surface-variant">المجال</label>
          <select id="events-filter-domain" name="domain" defaultValue={filters.domain} className="h-11 w-full rounded-lg border border-border-default bg-surface-page px-3">
            <option value="">كل المجالات</option>
            {categories.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="events-filter-scope" className="mb-2 block text-sm font-medium text-on-surface-variant">الفترة</label>
          <select id="events-filter-scope" name="scope" defaultValue={filters.scope} className="h-11 w-full rounded-lg border border-border-default bg-surface-page px-3">
            {publicScopeValues.map((scope) => <option key={scope} value={scope}>{scope === 'upcoming' ? 'القادمة' : scope === 'past' ? 'السابقة' : 'الكل'}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="events-filter-sort" className="mb-2 block text-sm font-medium text-on-surface-variant">الترتيب</label>
          <select id="events-filter-sort" name="sort" defaultValue={filters.sort} className="h-11 w-full rounded-lg border border-border-default bg-surface-page px-3">
            {publicSortValues.map((sort) => <option key={sort} value={sort}>{sort === 'title_ASC' ? 'العنوان تصاعديًا' : sort === 'title_DESC' ? 'العنوان تنازليًا' : sort === 'startAt_DESC' ? 'الأحدث أولًا' : 'الأقرب أولًا'}</option>)}
          </select>
        </div>
        <div className="md:col-span-2 lg:col-span-4">
          <Link href="/events" className="inline-flex min-h-11 items-center text-sm font-medium text-text-secondary underline-offset-4 hover:text-primary hover:underline">
            مسح الكل
          </Link>
        </div>
      </div>
    </details>
  )
}
