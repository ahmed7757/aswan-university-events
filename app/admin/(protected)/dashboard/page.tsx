import Link from "next/link";
import { PageHeading } from "@/features/admin/ui/PageHeading";
import { loadAdminStats } from "@/server/admin/stats";
import { requireActor } from "@/server/auth/actor";
import { Calendar, CalendarDays, CircleAlert, CircleCheck } from 'lucide-react'
import Icon from '@/features/ui/Icon'
import { DashboardEventsTable } from "./dashboard-events-table";


export default async function AdminDashboard() {
  const actor = await requireActor();
  const stats = await loadAdminStats(actor);

  return (
      <div dir="rtl">
        <PageHeading
          title="نظرة عامة"
          description="إدارة الأحداث بحسب صلاحيات حسابك"
          action={<Link href="/admin/events/create" className="inline-flex items-center gap-2 rounded-lg bg-primary-container px-4 py-2 font-semibold text-white">إنشاء حدث جديد</Link>}
        />
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {/* Total Events Card */}
          <div className="bg-white rounded-xl border border-border-default p-6 shadow-sm hover:shadow-lg transition-all duration-200">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Icon icon={CalendarDays} size={24} />
              </div>
              <div>
                <p className="text-text-secondary text-sm">إجمالي الفعاليات</p>
                <p className="text-3xl font-bold text-on-surface">
                  {stats.total || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Published Events Card */}
          <div className="bg-white rounded-xl border border-border-default p-6 shadow-sm hover:shadow-lg transition-all duration-200">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-state-success/10 flex items-center justify-center">
                <Icon icon={CircleCheck} size={24} />
              </div>
              <div>
                <p className="text-text-secondary text-sm">
                  الفعاليات المنشورة
                </p>
                <p className="text-3xl font-bold text-on-surface">
                  {stats.published || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Draft Events Card */}
          <div className="bg-white rounded-xl border border-border-default p-6 shadow-sm hover:shadow-lg transition-all duration-200">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-state-warning/10 flex items-center justify-center">
                <Icon icon={CircleAlert} size={24} />
              </div>
              <div>
                <p className="text-text-secondary text-sm">الفعاليات المسودة</p>
                <p className="text-3xl font-bold text-on-surface">
                  {stats.draft || 0}
                </p>
              </div>
            </div>
          </div>

          {/* Today's Events Card */}
          <div className="bg-white rounded-xl border border-border-default p-6 shadow-sm hover:shadow-lg transition-all duration-200">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                <Icon icon={Calendar} size={24} />
              </div>
              <div>
                <p className="text-text-secondary text-sm">الفعاليات اليوم</p>
                <p className="text-3xl font-bold text-on-surface">
                  {stats.today || 0}
                </p>
              </div>
            </div>
          </div>
        </div>

        <DashboardEventsTable />
      </div>
  );
}
