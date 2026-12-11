"use client"

import Link from 'next/link'
import Image from 'next/image'
import { CalendarIcon, MapPinIcon, CheckCircleIcon, AcademicCapIcon } from '@heroicons/react/24/outline'
import EventsList from '@/features/events/ui/events-list'
import PublicChrome from '@/features/public/ui/PublicChrome'

// Mock data for initial rendering - will be replaced by server data
import type { Event, Faculty, Category } from '@/features/events/types/event.types'

const mockEvents: Event[] = [
  {
    id: '1',
    slug: 'first-international-conference-sustainable-development-renewable-energy',
    title: 'المؤتمر الدولي الأول للتنمية المستدامة والطاقة المتجددة في صعيد مصر',
    description: 'يجمع المؤتمر نخبة من الباحثين وقادة الصناعة في مجالات الطاقة الشمسية وإدارة الموارد المائية لمناقشة استراتيجيات التحول الأخضر لجنوب الوادي، بالتعاون مع محطة بنبان للطاقة الشمسية بأسوان.',
    summary: 'مؤتمر دولي يجمع باحثين وقادة صناعة في الطاقة المتجددة والمياه',
    facultyId: '1',
    categoryId: '1',
    coverImageUrl: 'https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=450&fit=crop',
    coverImagePublicId: 'aswan-events/conference-1',
    startAt: new Date('2025-11-15T09:00:00'),
    endAt: new Date('2025-11-17T17:00:00'),
    format: 'IN_PERSON' as const,
    venue: 'مركز المؤتمرات الكبرى - الحرم الجامعي بصحاري',
    faculty: { id: '1', name: 'كلية هندسة الطاقة', slug: 'energy-engineering', createdAt: new Date(), updatedAt: new Date() },
    category: { id: '1', name: 'مؤتمر', slug: 'conference', createdAt: new Date(), updatedAt: new Date() },
    images: [],
    status: 'PUBLISHED',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '2',
    slug: 'workshop-ai-techniques-scientific-research',
    title: 'ورشة عمل: تقنيات الذكاء الاصطناعي في البحث العلمي',
    description: 'ورشة عمل عملية لتطبيق أدوات الذكاء الاصطناعي في تحليل البيانات وكتابة الأوراق العلمية.',
    summary: 'تدريب عملي على أدوات الذكاء الاصطناعي للباحثين',
    facultyId: '2',
    categoryId: '2',
    coverImageUrl: 'https://images.unsplash.com/photo-1555949963-aa79dcee981c?w=800&h=450&fit=crop',
    coverImagePublicId: 'aswan-events/workshop-ai',
    startAt: new Date('2025-11-20T10:00:00'),
    endAt: new Date('2025-11-20T16:00:00'),
    format: 'IN_PERSON' as const,
    venue: 'مختبر الحوسبة - كلية الحاسبات والمعلومات',
    faculty: { id: '2', name: 'كلية الحاسبات والمعلومات', slug: 'computing', createdAt: new Date(), updatedAt: new Date() },
    category: { id: '2', name: 'ورشة عمل', slug: 'workshop', createdAt: new Date(), updatedAt: new Date() },
    images: [],
    status: 'PUBLISHED',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: '3',
    slug: 'annual-job-fair-graduates',
    title: 'ملتقى التوظيف السنوي - فرص عمل للخريجين',
    description: 'ملتقى توظيف يجمع كبرى الشركات والمؤسسات لتوفير فرص عمل للخريجين الجدد.',
    summary: 'ملتقى توظيف سنوي مع كبرى الشركات',
    facultyId: '3',
    categoryId: '3',
    coverImageUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&h=450&fit=crop',
    coverImagePublicId: 'aswan-events/job-fair',
    startAt: new Date('2025-11-25T09:00:00'),
    endAt: new Date('2025-11-26T15:00:00'),
    format: 'IN_PERSON' as const,
    venue: 'الصالة المغطاة - الحرم الجامعي',
    faculty: { id: '3', name: 'كلية التجارة', slug: 'commerce', createdAt: new Date(), updatedAt: new Date() },
    category: { id: '3', name: 'فعالية اجتماعية', slug: 'social-event', createdAt: new Date(), updatedAt: new Date() },
    images: [],
    status: 'PUBLISHED',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
]

const mockPagination = {
  page: 1,
  pageSize: 12,
  totalCount: 3,
  totalPages: 1,
}

const faculties: Faculty[] = [
  { id: '1', name: 'كلية هندسة الطاقة', slug: 'energy-engineering', createdAt: new Date(), updatedAt: new Date() },
  { id: '2', name: 'كلية الحاسبات والمعلومات', slug: 'computing', createdAt: new Date(), updatedAt: new Date() },
  { id: '3', name: 'كلية التجارة', slug: 'commerce', createdAt: new Date(), updatedAt: new Date() },
  { id: '4', name: 'كلية الطب البشري', slug: 'medicine', createdAt: new Date(), updatedAt: new Date() },
  { id: '5', name: 'كلية العلوم', slug: 'science', createdAt: new Date(), updatedAt: new Date() },
  { id: '6', name: 'كلية الآداب', slug: 'arts', createdAt: new Date(), updatedAt: new Date() },
]

export default function HomePage() {
  return (
    <PublicChrome active="home" role={null}>
    <div className="flex flex-col min-h-screen">
      {false && (<>
      {/* Top App Bar */}
      <header className="bg-surface-card sticky top-0 z-50 border-b border-border-default shadow-xs">
        <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          {/* Brand Logo */}
          <Link href="/" className="flex items-center gap-3.5 group text-decoration-none">
            <Image
              src="/header-logo.png"
              alt="شعار جامعة أسوان الرسمي"
              width={56}
              height={56}
              className="h-14 w-14 object-contain transition-transform duration-200 group-hover:scale-105"
              priority
            />
            <div className="flex flex-col text-right">
              <span className="font-headline-md text-xl sm:text-2xl font-bold text-brand-deep-teal leading-tight tracking-tight">
                جامعة أسوان <span className="text-primary-container font-medium text-lg sm:text-xl">| بوابة الفعاليات</span>
              </span>
              <span className="font-label-sm text-xs text-text-secondary leading-normal">
                جمهورية مصر العربية • قطاع شؤون خدمة المجتمع وتنمية البيئة
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-8">
            <Link
              href="#"
              className="text-primary font-bold text-sm sm:text-base border-b-2 border-primary pb-1.5 transition-all duration-200"
            >
              الرئيسية
            </Link>
            <Link
              href="/events"
              className="text-text-secondary hover:text-primary font-medium text-sm sm:text-base pb-1.5 transition-colors duration-150"
            >
              الفعاليات
            </Link>
            <Link
              href="/faculties"
              className="text-text-secondary hover:text-primary font-medium text-sm sm:text-base pb-1.5 transition-colors duration-150"
            >
              الكليات
            </Link>
            <Link
              href="#search-section"
              className="text-text-secondary hover:text-primary font-medium text-sm sm:text-base pb-1.5 transition-colors duration-150"
            >
              البحث
            </Link>
          </nav>

          {/* Trailing Actions */}
          <div className="flex items-center gap-3">
            <Link
              href="/admin/login"
              className="bg-primary-container hover:bg-brand-primary-hover text-white text-sm font-semibold px-4 py-2.5 rounded-lg shadow-sm hover:shadow transition-all duration-150 active:scale-95 flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-[18px]">login</span>
              <span>دخول البوابة</span>
            </Link>
          </div>
        </div>
      </header>
      </>)}

      <main className="flex-grow flex flex-col">
        {/* Hero Editorial Section */}
        <section id="search-section" className="relative overflow-hidden bg-gradient-to-b from-[#eaf4f7]/70 via-[#f3f9f9]/40 to-surface-page pt-12 pb-16 lg:pt-16 lg:pb-20 border-b border-border-subtle">
          <div className="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-secondary-fixed via-transparent to-transparent"></div>
          <div className="relative w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
            {/* Top Tagline Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-border-default shadow-xs mb-6">
              <span className="w-2.5 h-2.5 rounded-full bg-state-success animate-pulse"></span>
              <span className="font-label-sm text-xs font-semibold text-brand-deep-teal">
                بوابة الحراك الأكاديمي والطلابي الموحدة • أسوان ٢٠٢٥
              </span>
            </div>

            {/* Main Editorial Headline */}
            <div className="max-w-4xl mb-10">
              <h1 className="font-headline-lg text-3xl sm:text-4xl lg:text-[46px] text-on-surface mb-5 leading-[1.3] font-bold tracking-tight">
                اكتشف حراك المعرفة والثقافة في قلب النيل الخالد
              </h1>
              <p className="font-body-lg text-base sm:text-lg text-text-secondary leading-relaxed max-w-3xl">
                المنصة الرسمية المعتمدة لاستكشاف ومتابعة المؤتمرات الدولية، ورش العمل التطويرية، والملتقيات الثقافية والأنشطة الطلابية عبر كليات ومعاهد جامعة أسوان.
              </p>
            </div>

            {/* Live Search & Filter Panel */}
            <div className="bg-surface-card rounded-2xl border border-border-default shadow-md p-4 sm:p-5 mb-7">
              <form className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-center" onSubmit={(e) => e.preventDefault()}>
                {/* Search Input */}
                <div className="md:col-span-5 relative">
                  <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-text-secondary">
                    <span className="material-symbols-outlined text-[22px] text-primary">search</span>
                  </div>
                  <input
                    type="text"
                    placeholder="ابحث باسم المؤتمر، ورشة العمل، المحاضر، أو الكلية..."
                    className="w-full pr-11 pl-4 h-13 rounded-xl border border-border-default bg-[#FAF9F6]/60 font-body-sm text-sm text-on-surface placeholder:text-text-secondary/70 focus:border-primary-container focus:bg-white focus:ring-2 focus:ring-primary-container/20 transition-all duration-150"
                  />
                </div>

                {/* Category Dropdown */}
                <div className="md:col-span-2 relative">
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-text-secondary">
                    <span className="material-symbols-outlined text-[19px] text-primary">category</span>
                  </div>
                  <select className="w-full pr-9 pl-7 h-13 rounded-xl border border-border-default bg-[#FAF9F6]/60 font-body-sm text-sm text-on-surface focus:border-primary-container focus:bg-white focus:ring-2 focus:ring-primary-container/20 transition-all duration-150 appearance-none cursor-pointer">
                    <option value="">فئة الفعالية</option>
                    <option value="conf">مؤتمر دولي وعلمي</option>
                    <option value="workshop">ورشة عمل تدريبية</option>
                    <option value="cultural">ندوة وملتقى ثقافي</option>
                    <option value="student">أنشطة ومنافسات</option>
                    <option value="expo">معارض وتوظيف</option>
                  </select>
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-text-secondary">
                    <span className="material-symbols-outlined text-[18px]">expand_more</span>
                  </div>
                </div>

                {/* Faculty Dropdown */}
                <div className="md:col-span-2 relative">
                  <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none text-text-secondary">
                    <span className="material-symbols-outlined text-[19px] text-primary">school</span>
                  </div>
                  <select className="w-full pr-9 pl-7 h-13 rounded-xl border border-border-default bg-[#FAF9F6]/60 font-body-sm text-sm text-on-surface focus:border-primary-container focus:bg-white focus:ring-2 focus:ring-primary-container/20 transition-all duration-150 appearance-none cursor-pointer">
                    <option value="">جميع الكليات</option>
                    <option value="med">كلية الطب البشري</option>
                    <option value="energy">كلية هندسة الطاقة</option>
                    <option value="languages">كلية الألسن واللغات</option>
                    <option value="science">كلية العلوم</option>
                    <option value="agriculture">كلية الزراعة</option>
                    <option value="archaeology">كلية الآثار</option>
                    <option value="commerce">كلية التجارة</option>
                    <option value="arts">التربية النوعية والفنون</option>
                  </select>
                  <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none text-text-secondary">
                    <span className="material-symbols-outlined text-[18px]">expand_more</span>
                  </div>
                </div>

                {/* Date Dropdown */}
                <div className="md:col-span-1 relative">
                  <div className="absolute inset-y-0 right-0 pr-2.5 flex items-center pointer-events-none text-text-secondary">
                    <span className="material-symbols-outlined text-[18px] text-primary">calendar_month</span>
                  </div>
                  <select className="w-full pr-8 pl-5 h-13 rounded-xl border border-border-default bg-[#FAF9F6]/60 font-body-sm text-xs text-on-surface focus:border-primary-container focus:bg-white focus:ring-2 focus:ring-primary-container/20 transition-all duration-150 appearance-none cursor-pointer">
                    <option value="all">الموعد</option>
                    <option value="this_week">هذا الأسبوع</option>
                    <option value="this_month">هذا الشهر</option>
                    <option value="next_month">الشهر القادم</option>
                  </select>
                  <div className="absolute inset-y-0 left-0 pl-1.5 flex items-center pointer-events-none text-text-secondary">
                    <span className="material-symbols-outlined text-[16px]">expand_more</span>
                  </div>
                </div>

                {/* Search Button */}
                <div className="md:col-span-2">
                  <button type="submit" className="w-full h-13 bg-primary-container hover:bg-brand-primary-hover text-white font-semibold text-sm rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all duration-150 active:scale-98">
                    <span className="material-symbols-outlined text-[20px]">manage_search</span>
                    <span>تطبيق البحث</span>
                  </button>
                </div>
              </form>
            </div>

            {/* Quick Category Chips */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
              <span className="font-label-sm text-xs text-text-secondary font-medium whitespace-nowrap pl-2">تصفح سريع:</span>
              <button className="px-3.5 py-1.5 rounded-full bg-primary-container text-white text-xs font-semibold flex items-center gap-1 shadow-xs transition-all">
                <span>الكل</span>
              </button>
              <button className="px-3.5 py-1.5 rounded-full bg-surface-card text-text-secondary border border-border-default hover:border-primary/50 hover:text-primary text-xs font-medium whitespace-nowrap transition-colors">
                مؤتمرات علمية
              </button>
              <button className="px-3.5 py-1.5 rounded-full bg-surface-card text-text-secondary border border-border-default hover:border-primary/50 hover:text-primary text-xs font-medium whitespace-nowrap transition-colors">
                ورش عمل وتدريب
              </button>
              <button className="px-3.5 py-1.5 rounded-full bg-surface-card text-text-secondary border border-border-default hover:border-primary/50 hover:text-primary text-xs font-medium whitespace-nowrap transition-colors">
                ملتقيات ومعارض ثقافية
              </button>
              <button className="px-3.5 py-1.5 rounded-full bg-surface-card text-text-secondary border border-border-default hover:border-primary/50 hover:text-primary text-xs font-medium whitespace-nowrap transition-colors">
                مسابقات وابتكار
              </button>
              <button className="px-3.5 py-1.5 rounded-full bg-surface-card text-text-secondary border border-border-default hover:border-primary/50 hover:text-primary text-xs font-medium whitespace-nowrap transition-colors">
                ملتقيات التوظيف
              </button>
            </div>
          </div>
        </section>

        {/* Grounded Discovery Strip */}
        <section className="bg-surface-card border-b border-border-default py-5">
          <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 divide-y md:divide-y-0 md:divide-x md:divide-x-reverse divide-border-subtle">
              <div className="flex items-center gap-3.5 pt-2 md:pt-0">
                <div className="w-11 h-11 rounded-xl bg-surface-subtle border border-border-default flex items-center justify-center text-primary shrink-0">
                  <CheckCircleIcon className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-headline-sm text-sm font-bold text-on-surface">فعاليات أكاديمية موثقة</h4>
                  <p className="font-body-sm text-xs text-text-secondary mt-0.5">اعتماد رسمي صادر عن كليات ومعاهد الجامعة</p>
                </div>
              </div>
              <div className="flex items-center gap-3.5 pt-3 md:pt-0 md:pr-6">
                <div className="w-11 h-11 rounded-xl bg-surface-subtle border border-border-default flex items-center justify-center text-primary shrink-0">
                  <MapPinIcon className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-headline-sm text-sm font-bold text-on-surface">مقرات الفعاليات الميدانية</h4>
                  <p className="font-body-sm text-xs text-text-secondary mt-0.5">حرم صحاري، الحرم بالنفق، ومجمع الكليات بأسوان</p>
                </div>
              </div>
              <div className="flex items-center gap-3.5 pt-3 md:pt-0 md:pr-6">
                <div className="w-11 h-11 rounded-xl bg-surface-subtle border border-border-default flex items-center justify-center text-primary shrink-0">
                  <AcademicCapIcon className="h-6 w-6" />
                </div>
                <div>
                  <h4 className="font-headline-sm text-sm font-bold text-on-surface">مشاركة للطلاب والباحثين</h4>
                  <p className="font-body-sm text-xs text-text-secondary mt-0.5">تسجيل فوري وشهادات حضور معتمدة للمشاركين</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Featured Upcoming Event Spotlight */}
        <section className="py-12 lg:py-16">
          <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-6 bg-primary-container rounded-full"></span>
                <h2 className="font-headline-lg text-2xl sm:text-3xl font-bold text-on-surface">الفعالية الأبرز المميزة</h2>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-tertiary-container px-3 py-1.5 rounded-full bg-amber-50 border border-amber-200">
                <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                <span>التسجيل مفتوح حالياً</span>
              </span>
            </div>

            {/* Spotlight Card */}
            <div className="bg-surface-card rounded-2xl border border-border-default shadow-sm hover:shadow-md transition-all duration-300 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              {/* Image Area */}
              <div className="lg:col-span-5 relative min-h-[280px] lg:min-h-full">
                <Image
                  src="https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800&h=600&fit=crop"
                  alt="قاعة مؤتمرات جامعة أسوان"
                  fill
                  sizes="(min-width: 1024px) 42vw, 100vw"
                  className="object-cover"
                  priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-brand-deep-teal/70 via-transparent to-transparent lg:hidden"></div>
                <div className="absolute top-4 right-4 bg-brand-deep-teal/95 text-white font-medium text-xs px-3.5 py-1.5 rounded-full shadow-sm">
                  مؤتمر علمي دولي
                </div>
              </div>

              {/* Content Area */}
              <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between">
                <div>
                  {/* Faculty Tag & Badge */}
                  <div className="flex flex-wrap items-center gap-2.5 mb-4">
                    <span className="inline-flex items-center gap-1.5 text-primary text-xs font-semibold bg-surface-subtle px-3 py-1.5 rounded-lg border border-border-default">
                      <span className="material-symbols-outlined text-[17px]">account_balance</span>
                      <span>كلية هندسة الطاقة بالتعاون مع كلية العلوم</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-state-success text-xs font-semibold bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-100">
                      <span className="material-symbols-outlined text-[15px]">check_circle</span>
                      <span>معتمد أكاديمياً</span>
                    </span>
                  </div>

                  {/* Title */}
                  <h3 className="font-headline-lg text-xl sm:text-2xl font-bold text-on-surface mb-3.5 leading-snug">
                    المؤتمر الدولي الأول للتنمية المستدامة والطاقة المتجددة في صعيد مصر
                  </h3>

                  {/* Summary */}
                  <p className="font-body-md text-sm sm:text-base text-text-secondary leading-relaxed mb-6">
                    يجمع المؤتمر نخبة من الباحثين وقادة الصناعة في مجالات الطاقة الشمسية وإدارة الموارد المائية لمناقشة استراتيجيات التحول الأخضر لجنوب الوادي، بالتعاون مع محطة بنبان للطاقة الشمسية بأسوان.
                  </p>

                  {/* Metadata Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-border-subtle mb-6">
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-surface-subtle border border-border-default flex items-center justify-center text-primary shrink-0">
                        <CalendarIcon className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="font-label-sm text-xs text-text-secondary block">تاريخ الانعقاد</span>
                        <span className="font-headline-sm text-sm text-on-surface font-bold">١٥ - ١٧ نوفمبر ٢٠٢٥</span>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-lg bg-surface-subtle border border-border-default flex items-center justify-center text-primary shrink-0">
                        <MapPinIcon className="h-5 w-5" />
                      </div>
                      <div>
                        <span className="font-label-sm text-xs text-text-secondary block">المقر والقاعة</span>
                        <span className="font-headline-sm text-sm text-on-surface font-bold">مركز المؤتمرات الكبرى - الحرم الجامعي بصحاري</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* CTA */}
                <div className="pt-2">
                  <Link
                    href="/events/1"
                    className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl bg-primary-container hover:bg-brand-primary-hover text-white text-sm font-semibold shadow-sm hover:shadow transition-all duration-200 active:scale-95"
                  >
                    <span>تفاصيل الفعالية والتسجيل</span>
                    <span className="material-symbols-outlined text-[19px]">arrow_back</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Discover Events by Faculty */}
        <section id="faculties" className="py-14 bg-surface-card border-y border-border-default">
          <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
              <div>
                <div className="flex items-center gap-2.5 mb-2">
                  <span className="w-2.5 h-6 bg-primary-container rounded-full"></span>
                  <h2 className="font-headline-lg text-2xl sm:text-3xl font-bold text-on-surface">دليل الفعاليات</h2>
                </div>
                <p className="font-body-md text-sm sm:text-base text-text-secondary">تصفح الفعاليات وابحث حسب الكلية أو المجال</p>
              </div>
              <Link
                href="/events"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-brand-deep-teal transition-colors"
              >
                عرض جميع الكليات
                <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              </Link>
            </div>

            {/* Faculty Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {faculties.map((faculty) => (
                <Link
                  key={faculty.id}
                  href={`/events?faculty=${faculty.slug}`}
                  className="bg-surface-card rounded-xl border border-border-default p-4 hover:border-primary/50 hover:shadow-md transition-all duration-200 text-center group"
                >
                  <div className="w-16 h-16 mx-auto mb-3 rounded-xl bg-surface-subtle border border-border-default flex items-center justify-center text-primary group-hover:bg-primary/10 transition-colors">
                    <span className="material-symbols-outlined text-[28px]">school</span>
                  </div>
                  <h4 className="font-headline-sm text-sm font-bold text-on-surface">{faculty.name}</h4>
                  <span className="font-label-sm text-xs text-text-secondary block mt-1">استكشاف الفعاليات</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Upcoming Events Section */}
        <section id="events" className="py-16">
          <div className="w-full max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-6 bg-primary-container rounded-full"></span>
                <h2 className="font-headline-lg text-2xl sm:text-3xl font-bold text-on-surface">الفعاليات القادمة</h2>
              </div>
              <Link
                href="/events"
                className="inline-flex items-center gap-1.5 text-sm font-bold text-primary hover:text-brand-deep-teal transition-colors"
              >
                عرض جميع الفعاليات
                <span className="material-symbols-outlined text-[18px]">arrow_back</span>
              </Link>
            </div>

            <EventsList
              initialEvents={mockEvents}
              initialPagination={mockPagination}
            />
          </div>
        </section>
      </main>

      {false && (<>
      {/* Footer */}
      <footer className="bg-brand-deep-teal text-white py-12 mt-auto">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <Image
                  src="/footer-logo.png"
                  alt="شعار جامعة أسوان"
                  width={120}
                  height={40}
                  className="h-10"
                  style={{ width: 'auto' }}
                />
              </div>
              <p className="text-white/70 text-sm leading-relaxed">
                المنصة الرسمية لفعاليات جامعة أسوان - تجمع جميع الفعاليات الأكاديمية والطلابية في مكان واحد.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">روابط سريعة</h4>
              <nav className="space-y-2">
                <Link href="/events" className="text-white/70 hover:text-white text-sm transition-colors">جميع الفعاليات</Link>
                <Link href="/events?scope=upcoming" className="text-white/70 hover:text-white text-sm transition-colors">الفعاليات القادمة</Link>
                <Link href="/events?scope=past" className="text-white/70 hover:text-white text-sm transition-colors">الفعاليات السابقة</Link>
                <Link href="/faculties" className="text-white/70 hover:text-white text-sm transition-colors">الكليات</Link>
              </nav>
            </div>
            <div>
              <h4 className="font-semibold mb-4">التواصل</h4>
              <address className="text-white/70 text-sm leading-relaxed not-italic">
                جامعة أسوان، صحراوي<br />
                أسوان، جمهورية مصر العربية<br />
                <a href="mailto:events@aswu.edu.eg" className="hover:text-white transition-colors">events@aswu.edu.eg</a>
              </address>
            </div>
            <div>
              <h4 className="font-semibold mb-4">تابعنا</h4>
              <div className="flex gap-4">
                <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors" aria-label="فيسبوك">
                  <span className="material-symbols-outlined text-[24px]">facebook</span>
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors" aria-label="تويتر">
                  <span className="material-symbols-outlined text-[24px]">alternate_email</span>
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors" aria-label="لينكد إن">
                  <span className="material-symbols-outlined text-[24px]">work</span>
                </a>
                <a href="#" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors" aria-label="يوتيوب">
                  <span className="material-symbols-outlined text-[24px]">smart_display</span>
                </a>
              </div>
            </div>
          </div>
          <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-white/50 text-sm">
              © ٢٠٢٥ جامعة أسوان. جميع الحقوق محفوظة.
            </p>
            <div className="flex items-center gap-6 text-sm text-white/50">
              <Link href="/privacy" className="hover:text-white transition-colors">سياسة الخصوصية</Link>
              <Link href="/terms" className="hover:text-white transition-colors">شروط الاستخدام</Link>
              <Link href="/accessibility" className="hover:text-white transition-colors">إمكانية الوصول</Link>
            </div>
          </div>
        </div>
      </footer>
      </>)}
    </div>
    </PublicChrome>
  )
}
