import { publicScopeValues, publicSortValues, type PublicEventFilters } from '@/server/public-events/filters'

type FilterOption = {
  name: string
  slug: string
}

export default function PublicEventFilterControls({
  filters,
  faculties,
  categories,
}: {
  filters: PublicEventFilters
  faculties: FilterOption[]
  categories: FilterOption[]
}) {
  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      <div>
        <label htmlFor="events-filter-faculty" className="mb-2 block text-sm font-medium text-on-surface-variant">الكلية</label>
        <select id="events-filter-faculty" name="faculty" defaultValue={filters.faculty} className="h-10 w-full rounded-lg border border-border-default bg-surface-page px-3">
          <option value="">جميع الكليات والمعاهد</option>
          {faculties.map((faculty) => <option key={faculty.slug} value={faculty.slug}>{faculty.name}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="events-filter-domain" className="mb-2 block text-sm font-medium text-on-surface-variant">المجال</label>
        <select id="events-filter-domain" name="domain" defaultValue={filters.domain} className="h-10 w-full rounded-lg border border-border-default bg-surface-page px-3">
          <option value="">كل المجالات</option>
          {categories.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="events-filter-scope" className="mb-2 block text-sm font-medium text-on-surface-variant">الفترة</label>
        <select id="events-filter-scope" name="scope" defaultValue={filters.scope} className="h-10 w-full rounded-lg border border-border-default bg-surface-page px-3">
          {publicScopeValues.map((scope) => <option key={scope} value={scope}>{scope === 'upcoming' ? 'القادمة' : scope === 'past' ? 'السابقة' : 'الكل'}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="events-filter-sort" className="mb-2 block text-sm font-medium text-on-surface-variant">الترتيب</label>
        <select id="events-filter-sort" name="sort" defaultValue={filters.sort} className="h-10 w-full rounded-lg border border-border-default bg-surface-page px-3">
          {publicSortValues.map((sort) => <option key={sort} value={sort}>{sort === 'title_ASC' ? 'العنوان تصاعديًا' : sort === 'title_DESC' ? 'العنوان تنازليًا' : sort === 'startAt_DESC' ? 'الأحدث أولًا' : 'الأقرب أولًا'}</option>)}
        </select>
      </div>
    </div>
  )
}
