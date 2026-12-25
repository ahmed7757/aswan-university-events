import { buttonClassName } from "@/features/ui/Button";
import { requireActor } from "@/server/auth/actor";
import { prisma } from "@/lib/prisma";
import { getStaffDirectory } from "@/server/users/staff-directory";
import { PageHeading } from "@/features/admin/ui/PageHeading";
import Link from "next/link";
import { UserCog } from "lucide-react";
import { EmptyState } from "@/features/ui/EmptyState";
import { AdminCardRow } from "@/features/admin/ui/AdminCardRow";

const ROLE_LABELS: Record<string, string> = {
  PLATFORM_ADMIN: "مدير المنصة",
  SECTOR_OFFICER: "مسؤول قطاع",
  FACULTY_OFFICER: "مسؤول كلية",
};

export default async function UsersPage() {
  let users: Awaited<ReturnType<typeof getStaffDirectory>> | null = null;
  let failedToLoad = false;

  try {
    await requireActor(["PLATFORM_ADMIN"]);
    users = await getStaffDirectory(prisma);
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

  return (
    <div dir="rtl">
      <PageHeading
        title="إدارة المستخدمين"
        description="دليل حسابات فريق العمل"
      />

      <section className="overflow-hidden rounded-2xl border border-border-default bg-surface-card">
        {users.length === 0 ? (
<EmptyState icon={UserCog} message="لا يوجد مستخدمون لعرضهم" />
        ) : (
          <>
          <ul className="divide-y divide-border-default md:hidden">
            {users.map((user) => (
              <AdminCardRow
                key={user.email}
                title={
                  <span className="flex items-center justify-between gap-3">
                    <span className="min-w-0 break-words">{user.name}</span>
                    <span className={`status-badge shrink-0 ${user.isActive ? "status-badge--approved" : "status-badge--draft"}`}>
                      {user.isActive ? "نشط" : "غير نشط"}
                    </span>
                  </span>
                }
                meta={<span dir="ltr" className="block text-start">{user.email}</span>}
                extra={
                  <span className="flex w-full flex-wrap items-center gap-x-3 gap-y-1 text-xs text-text-secondary">
                    <span className="rounded-full bg-surface-subtle px-2.5 py-1 font-medium text-on-surface-variant">
                      {ROLE_LABELS[user.role] || user.role}
                    </span>
                    {user.faculty?.name && <span>{user.faculty.name}</span>}
                    <span className="tabular-nums">
                      آخر دخول:{" "}
                      {user.lastLoginAt
                        ? new Date(user.lastLoginAt).toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" })
                        : "لم يسجل الدخول"}
                    </span>
                  </span>
                }
              />
            ))}
          </ul>
          <div className="hidden overflow-x-auto md:block">
            <table className="admin-table table-fixed">
              <caption className="sr-only">دليل حسابات فريق العمل</caption>
              <thead>
                <tr className="text-start">
                  <th scope="col" className="w-[15%] text-start">الاسم</th>
                  <th scope="col" className="w-[25%] text-start">البريد الإلكتروني</th>
                  <th scope="col" className="w-[15%] text-start">الدور</th>
                  <th scope="col" className="hidden w-[15%] text-start lg:table-cell">الكلية</th>
                  <th scope="col" className="w-[10%] text-start">الحالة</th>
                  <th scope="col" className="hidden w-[20%] text-start lg:table-cell">آخر تسجيل دخول</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr
                    key={user.email}
                    className="border-b border-border-default last:border-0"
                  >
                    <td className="p-4 text-start font-medium"><span className="break-words">{user.name}</span></td>
                    <td className="p-4 text-start"><span className="break-words [overflow-wrap:anywhere]">{user.email}</span></td>
                    <td className="p-4 text-start">
                      {ROLE_LABELS[user.role] || user.role}
                    </td>
                    <td className="hidden text-start lg:table-cell">
                      {user.faculty?.name || "—"}
                    </td>
                    <td className="p-4 text-start">
                      <span className={`status-badge ${user.isActive ? "status-badge--approved" : "status-badge--draft"}`}>
                        {user.isActive ? "نشط" : "غير نشط"}
                      </span>
                    </td>
                    <td className="hidden text-start text-sm text-text-secondary lg:table-cell">
                      {user.lastLoginAt
                        ? new Date(user.lastLoginAt).toLocaleString("ar-EG", { dateStyle: "medium", timeStyle: "short" })
                        : "لم يسجل الدخول"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </>
        )}
      </section>
    </div>
  );
}
