"use client";

import Image from 'next/image'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { isNavigationActive, isNavigationVisible, publicNavigation, type PublicRole } from '@/features/public/navigation'

export default function PublicChrome({ children, active, role }: { children: React.ReactNode; active: string; role: PublicRole }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const close = (event: KeyboardEvent) => { if (event.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', close)
    return () => window.removeEventListener('keydown', close)
  }, [])
  const items = publicNavigation.filter((item) => isNavigationVisible(item, role))
  const renderItem = (item: (typeof publicNavigation)[number], mobile = false) => {
    const disabled = 'disabled' in item && item.disabled
    const className = `${isNavigationActive(item.key, active) ? 'font-bold text-primary border-primary' : 'text-text-secondary'} ${disabled ? 'cursor-not-allowed opacity-55' : 'hover:text-primary'} ${mobile ? 'block px-4 py-3' : 'pb-1.5'} text-sm transition-colors`
    if (disabled || !item.href) return <span key={item.key} aria-disabled="true" className={className}>{item.label}{mobile && <span className="mr-2 text-xs">(قريبًا)</span>}</span>
    return <Link key={item.key} href={item.href} aria-current={isNavigationActive(item.key, active) ? 'page' : undefined} className={className} onClick={() => setOpen(false)}>{item.label}</Link>
  }
  return <div dir="rtl" className="flex min-h-screen flex-col bg-surface-page">
    <header className="sticky top-0 z-50 border-b border-border-default bg-surface-card shadow-xs"><div className="mx-auto flex h-20 w-full max-w-[1320px] items-center justify-between px-4 sm:px-6 lg:px-8">
      <Link href="/" className="flex items-center gap-3.5"><Image src="/header-logo.png" alt="شعار جامعة أسوان الرسمي" width={56} height={56} className="h-14 w-14 object-contain" /><span className="hidden text-xl font-bold text-brand-deep-teal sm:inline">جامعة أسوان <span className="text-primary-container font-medium">| بوابة الفعاليات</span></span></Link>
      <button type="button" className="rounded-lg p-2 text-text-secondary md:hidden" aria-label="فتح القائمة" aria-expanded={open} onClick={() => setOpen((value) => !value)}><span className="material-symbols-outlined">{open ? 'close' : 'menu'}</span></button>
      <nav className="hidden items-center gap-6 md:flex" aria-label="التنقل العام">{items.map((item) => renderItem(item))}</nav>
    </div>{open && <nav className="border-t border-border-default bg-surface-card p-2 md:hidden" aria-label="التنقل العام">{items.map((item) => renderItem(item, true))}</nav>}</header>
    <div className="min-w-0 flex-1">{children}</div>
    <footer className="mt-auto bg-brand-deep-teal py-10 text-white"><div className="mx-auto grid max-w-7xl gap-8 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-3 lg:px-8"><div><Image src="/footer-logo.png" alt="شعار جامعة أسوان" width={120} height={40} className="mb-4 h-10 w-auto" /><p className="text-sm leading-relaxed text-white/70">المنصة الرسمية لفعاليات جامعة أسوان.</p></div><div><h2 className="mb-3 font-semibold">روابط سريعة</h2><div className="flex flex-col gap-2 text-sm text-white/70"><Link href="/events">جميع الفعاليات</Link><Link href="/faculties">الكليات</Link><Link href="/admin/login">دخول البوابة</Link></div></div><address className="text-sm not-italic leading-relaxed text-white/70">جامعة أسوان، جمهورية مصر العربية<br /><a href="mailto:events@aswu.edu.eg">events@aswu.edu.eg</a></address></div><div className="mx-auto mt-8 max-w-7xl border-t border-white/10 px-4 pt-5 text-sm text-white/50 sm:px-6 lg:px-8">Community Connect · تصور مبدئي لمنصة خدمة المجتمع وتنمية البيئة · 2026</div></footer>
    {active !== 'assistant' && <Link href="/assistant" aria-label="افتح المساعد الذكي" className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-4 z-40 inline-flex min-h-11 min-w-11 items-center justify-center rounded-full bg-primary-container px-4 text-sm font-semibold text-white shadow-lg transition hover:bg-brand-primary-hover focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2">المساعد</Link>}
  </div>
}
