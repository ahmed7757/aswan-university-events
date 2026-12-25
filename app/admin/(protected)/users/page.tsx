import { buttonClassName } from "@/features/ui/Button";
import { requireActor } from "@/server/auth/actor";
import { prisma } from "@/lib/prisma";
import { getStaffDirectory } from "@/server/users/staff-directory";
import { PageHeading } from "@/features/admin/ui/PageHeading";
import Link from "next/link";
import { UserCog } from "lucide-react";
import { EmptyState } from "@/features/ui/EmptyState";
import { CreateUserButton, UsersCardList } from "./users-card-list";

const ROLE_LABELS: Record<string, string> = {
  PLATFORM_ADMIN: "مدير المنصة",
  FACULTY_OFFICER: "مسؤول كلية",
};

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<{ role?: string; status?: string }>;
}) {
  const params = await searchParams;
  const roleFilter = params.role === "PLATFORM_ADMIN" || params.role === "FACULTY_OFFICER" ? params.role : "";
  const statusFilter = params.status === "active" || params.status === "inactive" ? params.status : "";
  let users: Awaited<ReturnType<typeof getStaffDirectory>> | null = null;
  let failedToLoad = false;
  let faculties: { id: string; name: string }[] = [];

  try {
    await requireActor(["PLATFORM_ADMIN"]);
    users = await getStaffDirectory(prisma);
    faculties = await prisma.faculty.findMany({ select: { id: true, name: true }, orderBy: { name: "asc" } });
  } catch (error) {
    if (
      error instanceof Error &&
      (error as { status?: number }).status === 403
    ) {
      return (
        <div dir="rtl" className="rounded-2xl border border-border-default bg-surface-card p-8 text-center">
          <p className="text-on-surface">هذه الصفحة متاحة لمدير المنصة فقط.</p>
          <Link href="/admin/events" className={buttonClassName({ className: "mt-4" })}>العودة إلى الفعاليات</Link>
        </div>
      );
    }

    failedToLoad = true;
  }

  if (failedToLoad || !users) {
    return (
      <div
        dir="rtl"
        className="rounded-2xl border border-error/20 bg-error-container/10 p-8 text-error"
        role="alert"
      >
        <p>تعذر تحميل دليل المستخدمين. يرجى المحاولة مرة أخرى.</p>
        <Link href="/admin/dashboard" className="mt-3 inline-flex min-h-11 items-center text-primary underline">العودة إلى لوحة التحكم</Link>
      </div>
    );
  }

  const filteredUsers = users.filter(
    (user) =>
      (!roleFilter || user.role === roleFilter) &&
      (!statusFilter || user.isActive === (statusFilter === "active")),
  );

  return (
    <div dir="rtl">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <PageHeading
          title="إدارة المستخدمين"
          description="دليل حسابات فريق العمل"
        />
        <CreateUserButton faculties={faculties} />
      </div>

      <form method="get" className="mb-4 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="users-role-filter" className="mb-1 block text-sm font-medium">الدور</label>
          <select id="users-role-filter" name="role" defaultValue={roleFilter} className="min-h-11 rounded-lg border border-border-default bg-surface-card px-3 text-sm">
            <option value="">كل الأدوار</option>
            {Object.entries(ROLE_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="users-status-filter" className="mb-1 block text-sm font-medium">الحالة</label>
          <select id="users-status-filter" name="status" defaultValue={statusFilter} className="min-h-11 rounded-lg border border-border-default bg-surface-card px-3 text-sm">
            <option value="">كل الحالات</option>
            <option value="active">نشط</option>
            <option value="inactive">موقوف</option>
          </select>
        </div>
        <button type="submit" className={buttonClassName({ variant: "secondary", className: "min-h-11" })}>تطبيق</button>
        {(roleFilter || statusFilter) && (
          <Link href="/admin/users" className="inline-flex min-h-11 items-center text-sm font-medium text-primary underline">إعادة تعيين</Link>
        )}
      </form>

      <section className="rounded-2xl border border-border-default bg-surface-card">
        {filteredUsers.length === 0 ? (
<EmptyState icon={UserCog} message="لا يوجد مستخدمون لعرضهم" />
        ) : (
          <>
          <UsersCardList users={filteredUsers} faculties={faculties} />
          </>
        )}
      </section>
    </div>
  );
}
