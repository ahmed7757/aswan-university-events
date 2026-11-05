"use client"

import LoginForm from '@/features/auth/ui/LoginForm'

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">لوحة إدارة الأحداث</h1>
          <p className="text-gray-600 mt-2">الرجاء تسجيل الدخول للوصول إلى لوحة إدارة الأحداث</p>
        </div>
        <LoginForm />
      </div>
    </div>
  )
}