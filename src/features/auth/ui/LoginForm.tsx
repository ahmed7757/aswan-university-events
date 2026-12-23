"use client"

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
      <div className="bg-surface-card border border-border-default rounded-2xl shadow-sm p-6 sm:p-8">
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
            <input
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
              className="min-h-11 w-full px-4 py-2 border border-border-default rounded-lg bg-surface-page text-on-surface focus:border-primary"
              placeholder="admin@aswan-university.edu"
              disabled={isLoading}
            />
            {fieldErrors.email && <p id="email-error" role="alert" className="mt-1 text-sm text-error">{fieldErrors.email}</p>}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-on-surface mb-2">
              كلمة المرور <span aria-hidden="true" className="text-error">*</span><span className="sr-only">(مطلوب)</span>
            </label>
            <input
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
              className="min-h-11 w-full px-4 py-2 border border-border-default rounded-lg bg-surface-page text-on-surface focus:border-primary"
              placeholder="••••••••"
              disabled={isLoading}
            />
            {fieldErrors.password && <p id="password-error" role="alert" className="mt-1 text-sm text-error">{fieldErrors.password}</p>}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="min-h-11 w-full bg-primary-container text-on-primary py-3 px-4 rounded-lg hover:bg-brand-primary-hover disabled:bg-surface-subtle disabled:text-text-secondary disabled:cursor-not-allowed transition-colors"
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
      </div>
    </div>
  )
}
