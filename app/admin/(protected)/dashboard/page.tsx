import { buttonClassName } from "@/features/ui/Button";
import Link from "next/link";
import { redirect } from "next/navigation";
import { PageHeading } from "@/features/admin/ui/PageHeading";
import { loadAdminStats } from "@/server/admin/stats";
import { AuthError, requireActor, type Actor } from "@/server/auth/actor";
import { Calendar, CalendarDays, CircleAlert, CircleCheck } from 'lucide-react'
import Icon from '@/features/ui/Icon'
import { DashboardEventsTable } from "./dashboard-events-table";
import { Card } from "@/features/ui/Card"
import { ErrorState } from "@/features/ui/EmptyState"
import { ButtonLink } from "@/features/ui/Button"
import { logger } from '@/lib/logger'


export default async function AdminDashboard() {
  let actor: Actor;

  try {
    actor = await requireActor();
  } catch (error) {
    if (error instanceof AuthError && error.status === 401) {
      redirect("/admin/login");
    }

    throw error;
  }

  let stats: { total: number; published: number; draft: number; today: number } | null = null;

  try {
    stats = await loadAdminStats(actor);
  } catch (error) {
    logger.error("admin-dashboard", "Failed to load admin dashboard stats", error);
  }

  return (
      <div dir="rtl">
        <PageHeading
          title="نظرة عامة"
          description="إدارة الفعاليات بحسب صلاحيات حسابك"
          action={<Link href="/admin/events/create" className={buttonClassName()}>إنشاء فعالية جديدة</Link>}
        />
        {/* Stats Cards */}
        {stats === null ? (
          <Card className="mb-8">
            <ErrorState
              message="تعذر تحميل إحصائيات لوحة التحكم. يرجى المحاولة مرة أخرى."
              action={<ButtonLink href="/admin/dashboard" variant="secondary">المحاولة مرة أخرى</ButtonLink>}
            />
          </Card>
        ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Total Events Card */}
          <Card className="p-6">
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-text-secondary text-sm">إجمالي الفعاليات</p>
                <p className="text-headline-lg font-bold tabular-nums text-on-surface">
                  {stats?.total ?? 0}
                </p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center">
                <Icon icon={CalendarDays} size={24} className="text-primary" />
              </span>
            </div>
          </Card>

          {/* Published Events Card */}
          <Card className="p-6">
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-text-secondary text-sm">
                  الفعاليات المنشورة
                </p>
                <p className="text-headline-lg font-bold tabular-nums text-on-surface">
                  {stats?.published ?? 0}
                </p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center">
                <Icon icon={CircleCheck} size={24} className="text-primary" />
              </span>
            </div>
          </Card>

          {/* Draft Events Card */}
          <Card className="p-6">
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-text-secondary text-sm">الفعاليات المسودة</p>
                <p className="text-headline-lg font-bold tabular-nums text-on-surface">
                  {stats?.draft ?? 0}
                </p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center">
                <Icon icon={CircleAlert} size={24} className="text-primary" />
              </span>
            </div>
          </Card>

          {/* Today's Events Card */}
          <Card className="p-6">
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-text-secondary text-sm">الفعاليات اليوم</p>
                <p className="text-headline-lg font-bold tabular-nums text-on-surface">
                  {stats?.today ?? 0}
                </p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center">
                <Icon icon={Calendar} size={24} className="text-primary" />
              </span>
            </div>
          </Card>
        </div>
        )}

        <DashboardEventsTable />
      </div>
  );
}
