import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowRight } from 'lucide-react'
import Icon from '@/features/ui/Icon'

type PageHeadingProps = {
  title: string;
  description?: string;
  action?: ReactNode;
  back?: boolean;
};

export function PageHeading({ title, description, action, back = false }: PageHeadingProps) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between" dir="rtl">
      <div>
        {back && (
          <Link
            href="/admin/events"
            className="-ms-2 mb-3 inline-flex min-h-11 items-center gap-1 px-2 text-sm font-medium text-text-secondary hover:text-primary"
          >
            <Icon icon={ArrowRight} size={18} />
            العودة إلى الفعاليات
          </Link>
        )}
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-headline-lg font-bold text-on-surface text-balance">{title}</h1>
        </div>
        {description && <p className="mt-2 text-text-secondary">{description}</p>}
      </div>
      {action}
    </div>
  );
}
