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
      return null;
    }

    failedToLoad = true;
  }

  if (failedToLoad || !users) {
    return (
      <main
        dir="rtl"
        className="rounded-2xl border border-error/20 bg-error-container/10 p-8 text-error"
        role="alert"
      >
        <p>تعذر تحميل دليل المستخدمين. يرجى المحاولة مرة أخرى.</p>
        <Link href="/admin/dashboard" className="mt-3 inline-block text-primary underline">العودة إلى لوحة التحكم</Link>
      </main>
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
                title={user.name}
                meta={user.email}
                badge={
                  <span className={`status-badge ${user.isActive ? "status-badge--approved" : "status-badge--draft"}`}>
                    {user.isActive ? "نشط" : "غير نشط"}
                  </span>
                }
                extra={
                  <span className="w-full break-words text-xs text-text-secondary">
                    {ROLE_LABELS[user.role] || user.role}
                    {" · "}
                    {user.faculty?.name || "—"}
                    {" · "}
                    {user.lastLoginAt
                      ? new Date(user.lastLoginAt).toLocaleString("ar-EG")
                      : "لم يسجل الدخول"}
                  </span>
                }
              />
            ))}
          </ul>
          <div className="hidden overflow-x-auto md:block">
            <table className="min-w-full table-fixed text-start">
              <thead className="border-b border-border-default text-sm text-text-secondary">
                <tr className="text-start">
                  <th scope="col" className="w-1/6 p-4 text-start">الاسم</th>
                  <th scope="col" className="w-1/4 p-4 text-start">البريد الإلكتروني</th>
                  <th scope="col" className="w-1/6 p-4 text-start">الدور</th>
                  <th scope="col" className="w-1/6 p-4 text-start">الكلية</th>
                  <th scope="col" className="w-1/6 p-4 text-start">الحالة</th>
                  <th scope="col" className="w-1/5 p-4 text-start">آخر تسجيل دخول</th>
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
                    <td className="p-4 text-start">
                      {user.faculty?.name || "—"}
                    </td>
                    <td className="p-4 text-start">
                      {user.isActive ? "نشط" : "غير نشط"}
                    </td>
                    <td className="p-4 text-start text-sm text-text-secondary">
                      {user.lastLoginAt
                        ? new Date(user.lastLoginAt).toLocaleString("ar-EG")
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
