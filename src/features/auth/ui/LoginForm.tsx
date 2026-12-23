"use client"

import { buttonClassName } from "@/features/ui/Button";
import { Input } from "@/features/ui/Input";
import { Card } from "@/features/ui/Card";
import { Spinner } from "@/features/ui/EmptyState"
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { cn } from '@/lib/utils'
import { LoginCredentials } from '../lib/auth.types'

interface LoginFormProps {
  className?: string
}

export default function LoginForm({ className }: LoginFormProps) {
  const [credentials, setCredentials] = useState<LoginCredentials>({ email: '', password: '' })
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState('')
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({})

  const router = useRouter()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setCredentials(prev => ({ ...prev, [name]: value }))
    setFieldErrors(prev => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const nextErrors: { email?: string; password?: string } = {}
    if (!credentials.email.trim()) nextErrors.email = 'أدخل البريد الإلكتروني'
    if (!credentials.password) nextErrors.password = 'أدخل كلمة المرور'
    setFieldErrors(nextErrors)
    if (nextErrors.email || nextErrors.password) {
      document.getElementById(nextErrors.email ? 'email' : 'password')?.focus()
      return
    }
    setIsLoading(true)
    setError('')

    try {
      const result = await signIn('credentials', {
        email: credentials.email,
        password: credentials.password,
        redirect: false,
      })

      if (result?.error) {
        setError('بيانات تسجيل الدخول غير صحيحة')
      } else {
        router.push('/admin')
      }
    } catch {
      setError('حدث خطأ أثناء تسجيل الدخول')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className={cn('max-w-md mx-auto', className)}>
      <Card panel className="p-6 shadow-sm sm:p-8">
        <div className="text-center mb-8">
          <h2 className="text-headline-md font-bold text-on-surface text-balance">تسجيل الدخول للوحة التحكم</h2>
          <p className="text-text-secondary mt-2">الرجاء تسجيل الدخول للوصول إلى لوحة إدارة الفعاليات</p>
        </div>

        <form id="login-form" onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div id="login-error" role="alert" className="bg-error-container/40 border border-error/30 text-error px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-on-surface mb-2">
              البريد الإلكتروني <span aria-hidden="true" className="text-error">*</span><span className="sr-only">(مطلوب)</span>
            </label>
            <Input
              id="email"
              name="email"
              type="email"
              dir="ltr"
              inputMode="email"
              autoComplete="email"
              aria-required="true"
              aria-invalid={fieldErrors.email ? true : undefined}
              aria-describedby={fieldErrors.email ? 'email-error' : error ? 'login-error' : undefined}
              value={credentials.email}
              onChange={handleChange}
              invalid={Boolean(fieldErrors.email)}
              placeholder="admin@aswan-university.edu"
              disabled={isLoading}
            />
            {fieldErrors.email && <p id="email-error" role="alert" className="mt-1 text-sm text-error">{fieldErrors.email}</p>}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-on-surface mb-2">
              كلمة المرور <span aria-hidden="true" className="text-error">*</span><span className="sr-only">(مطلوب)</span>
            </label>
            <Input
              id="password"
              name="password"
              type="password"
              dir="ltr"
              autoComplete="current-password"
              aria-required="true"
              aria-invalid={fieldErrors.password ? true : undefined}
              aria-describedby={fieldErrors.password ? 'password-error' : error ? 'login-error' : undefined}
              value={credentials.password}
              onChange={handleChange}
              invalid={Boolean(fieldErrors.password)}
              placeholder="••••••••"
              disabled={isLoading}
            />
            {fieldErrors.password && <p id="password-error" role="alert" className="mt-1 text-sm text-error">{fieldErrors.password}</p>}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={buttonClassName({ size: "lg", className: "w-full disabled:bg-surface-subtle disabled:text-text-secondary" })}
          >
            {isLoading ? (
              <span className="flex items-center justify-center">
                <Spinner />
                جاري تسجيل الدخول...
              </span>
            ) : (
              'تسجيل الدخول'
            )}
          </button>
        </form>
      </Card>
    </div>
  )
}
