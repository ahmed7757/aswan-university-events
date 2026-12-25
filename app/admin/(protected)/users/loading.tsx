export default function Loading() {
  return (
    <div dir="rtl" aria-busy="true">
      <div className="skeleton mb-6 h-10 w-56 rounded-lg" />
      <section className="overflow-hidden rounded-2xl border border-border-default bg-surface-card">
        <ul className="divide-y divide-border-subtle">
          {Array.from({ length: 5 }).map((_, index) => (
            <li key={index} className="flex min-h-[76px] items-center gap-3 px-3 py-2">
              <span className="skeleton h-10 w-10 shrink-0 rounded-full" />
              <span className="min-w-0 flex-1 space-y-2">
                <span className="skeleton block h-4 w-40 rounded" />
                <span className="skeleton block h-3 w-56 max-w-full rounded" />
                <span className="skeleton block h-3 w-32 rounded" />
              </span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
