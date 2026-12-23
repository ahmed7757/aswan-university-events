import { redirect } from "next/navigation";
import { getActor } from "@/server/auth/actor";
import LoginForm from "@/features/auth/ui/LoginForm";


export default async function AdminLoginPage() {
  const actor = await getActor();
  if (actor) redirect("/admin");

  return (
    <div className="min-h-screen bg-surface-page flex items-center justify-center py-section page-gutter">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-headline-lg font-bold text-on-surface mb-2 text-balance">
            جامعة أسوان | بوابة خدمة المجتمع
          </h1>
          <p className="text-text-secondary mt-2">تسجيل الدخول للوحة التحكم</p>
        </div>
        <LoginForm />
      </div>
    </div>
  );
}
