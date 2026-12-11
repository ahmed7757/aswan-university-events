import { requireActor } from '@/server/auth/actor'
import { prisma } from '@/lib/prisma'
import { getStaffDirectory } from '@/server/users/staff-directory'

export const dynamic = 'force-dynamic'

export default async function UsersPage() {
  try {
    await requireActor(['PLATFORM_ADMIN'])
    const users = await getStaffDirectory(prisma)

    return (
      <main dir="rtl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">إدارة المستخدمين</h1>
          <p className="mt-2 text-text-secondary">دليل حسابات فريق العمل</p>
        </div>

        <section className="overflow-hidden rounded-2xl border border-border-default bg-white shadow-sm">
          {users.length === 0 ? (
            <div className="p-12 text-center text-text-secondary">لا يوجد مستخدمون لعرضهم</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-right">
                <thead className="border-b border-border-default text-sm text-text-secondary">
                  <tr>
                    <th className="p-4">الاسم</th>
                    <th className="p-4">البريد الإلكتروني</th>
                    <th className="p-4">الدور</th>
                    <th className="p-4">الكلية</th>
                    <th className="p-4">الحالة</th>
                    <th className="p-4">آخر تسجيل دخول</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((user) => (
                    <tr key={user.email} className="border-b border-border-default last:border-0">
                      <td className="p-4 font-medium">{user.name}</td>
                      <td className="p-4">{user.email}</td>
                      <td className="p-4">{user.role}</td>
                      <td className="p-4">{user.faculty?.name || "—"}</td>
                      <td className="p-4">{user.isActive ? "نشط" : "غير نشط"}</td>
                      <td className="p-4 text-sm text-text-secondary">
                        {user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString("ar-EG") : "لم يسجل الدخول"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    )
  } catch (error) {
    if (error instanceof Error && (error as { status?: number }).status === 403) {
      return null
    }

    return (
      <main dir="rtl" className="rounded-2xl border border-error/20 bg-error-container/10 p-8 text-error">
        تعذر تحميل دليل المستخدمين. يرجى المحاولة مرة أخرى.
      </main>
    )
  }
}
