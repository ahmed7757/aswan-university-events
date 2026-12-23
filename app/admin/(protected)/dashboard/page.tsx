import Link from "next/link";
import { redirect } from "next/navigation";
import { PageHeading } from "@/features/admin/ui/PageHeading";
import { loadAdminStats } from "@/server/admin/stats";
import { AuthError, requireActor, type Actor } from "@/server/auth/actor";
import { Calendar, CalendarDays, CircleAlert, CircleCheck } from 'lucide-react'
import Icon from '@/features/ui/Icon'
import { DashboardEventsTable } from "./dashboard-events-table";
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

  let stats = { total: 0, published: 0, draft: 0, today: 0 };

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
          action={<Link href="/admin/events/create" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-primary-container px-4 py-2 font-semibold text-on-primary [-webkit-tap-highlight-color:transparent] transition-transform duration-150 ease-out active:scale-96">إنشاء حدث جديد</Link>}
        />
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Total Events Card */}
          <div className="bg-surface-card rounded-xl border border-border-default p-6">
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-text-secondary text-sm">إجمالي الفعاليات</p>
                <p className="text-headline-lg font-bold tabular-nums text-on-surface">
                  {stats.total || 0}
                </p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center">
                <Icon icon={CalendarDays} size={24} />
              </span>
            </div>
          </div>

          {/* Published Events Card */}
          <div className="bg-surface-card rounded-xl border border-border-default p-6">
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-text-secondary text-sm">
                  الفعاليات المنشورة
                </p>
                <p className="text-headline-lg font-bold tabular-nums text-on-surface">
                  {stats.published || 0}
                </p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center">
                <Icon icon={CircleCheck} size={24} />
              </span>
            </div>
          </div>

          {/* Draft Events Card */}
          <div className="bg-surface-card rounded-xl border border-border-default p-6">
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-text-secondary text-sm">الفعاليات المسودة</p>
                <p className="text-headline-lg font-bold tabular-nums text-on-surface">
                  {stats.draft || 0}
                </p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center">
                <Icon icon={CircleAlert} size={24} />
              </span>
            </div>
          </div>

          {/* Today's Events Card */}
          <div className="bg-surface-card rounded-xl border border-border-default p-6">
            <div className="flex items-start gap-3">
              <div className="min-w-0 flex-1">
                <p className="text-text-secondary text-sm">الفعاليات اليوم</p>
                <p className="text-headline-lg font-bold tabular-nums text-on-surface">
                  {stats.today || 0}
                </p>
              </div>
              <span className="flex h-10 w-10 shrink-0 items-center justify-center">
                <Icon icon={Calendar} size={24} />
              </span>
            </div>
          </div>
        </div>

        <DashboardEventsTable />
      </div>
  );
}
