import Image from "next/image";
import { redirect } from "next/navigation";
import { getActor } from "@/server/auth/actor";
import LoginForm from "@/features/auth/ui/LoginForm";
import { SkipLink } from "@/features/ui/SkipLink";


export default async function AdminLoginPage() {
  const actor = await getActor();
  if (actor) redirect("/admin");

  return (
    <main id="main-content" tabIndex={-1} className="min-h-screen bg-surface-page flex items-center justify-center py-section page-gutter outline-none">
      <SkipLink href="#login-form" />
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <Image
            src="/aswan%20header%20logo.png"
            alt=""
            width={1536}
            height={1024}
            sizes="144px"
            className="mx-auto h-24 w-auto object-contain"
          />
          <h1 className="text-headline-lg font-bold text-on-surface mb-2 text-balance">
            جامعة أسوان
          </h1>
          <p className="text-text-secondary mt-2">تسجيل الدخول للوحة التحكم</p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
