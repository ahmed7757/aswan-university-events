"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { cn } from "@/lib/utils";

interface Event {
  id: string;
  slug: string;
  coverImageUrl: string;
  title: string;
  faculty?: { name: string } | null;
  summary: string | null;
  startAt: string;
}

interface Pagination {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export default function EventsListing() {
  const [events, setEvents] = useState<Event[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    pageSize: 12,
    totalCount: 0,
    totalPages: 0,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchEvents = useCallback(async (page: number) => {
    try {
      const response = await fetch(
        `/api/public/events?page=${page}&pageSize=12`,
      );
      if (!response.ok) {
        throw new Error("Failed to fetch events");
      }

      const data: { events: Event[]; pagination: Pagination } =
        await response.json();
      setEvents(data.events);
      setPagination(data.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to fetch events");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => fetchEvents(1));
  }, [fetchEvents]);

  const handlePageChange = (page: number) => {
    setError("");
    setIsLoading(true);
    void fetchEvents(page);
  };

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
        {error}
      </div>
    );
  }

  return (
    <div className="py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row mb-8 items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">جميع الفعاليات</h1>
            <p className="text-text-secondary text-sm">
              اكتشف الفعاليات القادمة والحالية والمنتهية
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border-default text-text-secondary hover:text-primary transition-colors text-sm font-medium"
            >
              <span className="material-symbols-outlined text-[16px]">
                home
              </span>
              الرئيسية
            </Link>
          </div>
        </div>

        {/* Filter & Toolbar */}
        <div className="bg-surface-card rounded-xl border border-border-default shadow-sm p-5 mb-6">
          <form
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-center"
            onSubmit={(e) => e.preventDefault()}
          >
            {/* Search Field */}
            <div>
              <input
                type="text"
                placeholder="ابحث عن فعالية، ندوة، أو محاضر..."
                className="w-full h-10 pr-9 pl-4 rounded-lg bg-surface-page border border-border-default focus:border-primary focus:ring-2 focus:ring-primary/20 text-on-surface font-body-md text-body-md transition-all placeholder:text-text-secondary"
              />
              <span className="material-symbols-outlined absolute right-3.5 top-3 text-text-secondary pointer-events-none">
                search
              </span>
            </div>

            {/* Faculty Filter */}
            <div>
              <select className="w-full h-10 pr-3 pl-8 rounded-lg bg-surface-page border border-border-default focus:border-primary focus:ring-2 focus:ring-primary/20 text-on-surface font-body-md text-body-md appearance-none cursor-pointer">
                <option value="">جميع الكليات والمعاهد</option>
                <option value="energy">كلية هندسة الطاقة</option>
                <option value="medicine">كلية الطب البشري</option>
                <option value="science">كلية العلوم</option>
                <option value="languages">كلية الألسن واللغات</option>
                <option value="agriculture">
                  كلية الزراعة والموارد الطبيعية
                </option>
                <option value="arts">كلية التربية النوعية والفنون</option>
                <option value="business">كلية التجارة وإدارة الأعمال</option>
              </select>
            </div>

            {/* Date Period Segmented Filter */}
            <div className="mt-4 pt-4 border-t border-border-subtle flex flex-wrap items-center justify-between gap-4">
              <div
                className="inline-flex p-1 bg-surface-subtle rounded-lg border border-border-default"
                role="group"
              >
                <button
                  className="px-4 py-1.5 text-sm font-label-md rounded-md bg-surface-card text-primary font-bold shadow-sm transition-all"
                  data-period="upcoming"
                  type="button"
                >
                  الفعاليات القادمة
                </button>
                <button
                  className="px-4 py-1.5 text-sm font-label-md rounded-md text-text-secondary hover:text-on-surface transition-all"
                  data-period="past"
                  type="button"
                >
                  الفعاليات السابقة
                </button>
                <button
                  className="px-4 py-1.5 text-sm font-label-md rounded-md text-text-secondary hover:text-on-surface transition-all"
                  data-period="all"
                  type="button"
                >
                  جميع الفعاليات
                </button>
              </div>
            </div>

            {/* Reset Button */}
            <div className="mt-4 pt-2">
              <button
                className="w-full h-10 inline-flex items-center justify-center gap-1.5 px-4 rounded-lg border border-border-default text-text-secondary hover:text-state-error hover:border-state-error/40 hover:bg-error-container/20 font-label-md text-label-md transition-all"
                id="reset-filters-btn"
              >
                <span className="material-symbols-outlined text-[18px]">
                  filter_alt_off
                </span>
                مسح الكل
              </button>
            </div>
          </form>
        </div>

        {/* Events Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoading ? (
            <div className="flex justify-center items-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
          ) : events.length === 0 ? (
            <div className="text-center py-12 text-text-secondary">
              <span className="material-symbols-outlined text-48 mb-4">
                event
              </span>
              <h3 className="font-headline-sm text-headline-sm font-bold text-text-secondary">
                لا توجد فعاليات مطابقة
              </h3>
              <p className="text-text-secondary text-sm">
                جرب تغيير الفلاتر أو عرض جميع الفعاليات
              </p>
            </div>
          ) : (
            events.map((event) => (
              <Link
                key={event.id}
                href={`/events/${event.slug}`}
                className="bg-surface-card rounded-xl border border-border-default overflow-hidden hover:border-primary/40 hover:shadow-lg transition-all duration-200 group"
              >
                <Image
                  src={event.coverImageUrl}
                  alt={event.title}
                  width={400}
                  height={225}
                  sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  priority
                />
                <div className="p-5 flex flex-col justify-between">
                  <div className="flex items-center gap-2 text-primary font-label-sm text-label-sm font-semibold mb-2">
                    <span className="material-symbols-outlined text-[16px]">
                      school
                    </span>
                    <span>{event.faculty?.name || "كلية"}</span>
                  </div>
                  <h3 className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary transition-colors line-clamp-2 leading-snub mb-2">
                    {event.title}
                  </h3>
                  <p className="font-body-sm text-body-sm text-text-secondary line-clamp-2 mb-3">
                    {event.summary}
                  </p>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <span className="material-symbols-outlined h-4 w-4">
                      schedule
                    </span>
                    <span>{formatDateForDisplay(event.startAt)}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-primary font-label-md text-label-md font-bold hover:text-brand-primary-hover transition-colors group-hover:underline">
                    التفاصيل
                    <span className="material-symbols-outlined text-[16px]">
                      arrow_forward
                    </span>
                  </span>
                </div>
              </Link>
            ))
          )}
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="mt-8 flex justify-center items-center">
            <nav>
              <button
                onClick={() => handlePageChange(1)}
                className={cn(
                  "px-4 py-2 rounded-lg",
                  pagination.page === 1 &&
                    "bg-blue-600 text-white bg-white text-gray-600 hover:bg-gray-100 border border-gray-300",
                )}
              >
                1
              </button>
              {pagination.page > 2 && <span className="ellipsis mx-2">…</span>}
              {pagination.page > 1 &&
                pagination.page < pagination.totalPages && (
                  <button
                    onClick={() => handlePageChange(pagination.page - 1)}
                    className={cn(
                      "px-4 py-2 rounded-lg",
                      pagination.page - 1 === pagination.page &&
                        "bg-blue-600 text-white bg-white text-gray-600 hover:bg-gray-100 border border-gray-300",
                    )}
                  >
                    Previous
                  </button>
                )}
              {pagination.page < pagination.totalPages && (
                <button
                  onClick={() => handlePageChange(pagination.page + 1)}
                  className={cn(
                    "px-4 py-2 rounded-lg",
                    pagination.page + 1 === pagination.page &&
                      "bg-blue-600 text-white bg-white text-gray-600 hover:bg-gray-100 border border-gray-300",
                  )}
                >
                  Next
                </button>
              )}
              {pagination.page < pagination.totalPages - 1 && (
                <span className="ellipsis mx-2">…</span>
              )}
              {pagination.page !== pagination.totalPages && (
                <button
                  onClick={() => handlePageChange(pagination.totalPages)}
                  className={cn(
                    "px-4 py-2 rounded-lg",
                    pagination.totalPages === pagination.page &&
                      "bg-blue-600 text-white bg-white text-gray-600 hover:bg-gray-100 border border-gray-300",
                  )}
                >
                  {pagination.totalPages}
                </button>
              )}
            </nav>
          </div>
        )}
      </div>
    </div>
  );
}

function formatDateForDisplay(date: Date | string): string {
  return new Date(date).toLocaleDateString("ar-EG", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
