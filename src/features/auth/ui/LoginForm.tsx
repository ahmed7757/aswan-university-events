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

  const router = useRouter()

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setCredentials(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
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
          <h1 className="text-headline-md font-bold text-on-surface text-balance">تسجيل الدخول للوحة التحكم</h1>
          <p className="text-text-secondary mt-2">الرجاء تسجيل الدخول للوصول إلى لوحة إدارة الفعاليات</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div role="alert" className="bg-error-container/40 border border-error/30 text-error px-4 py-3 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-on-surface mb-2">
              البريد الإلكتروني
            </label>
            <input
              id="email"
              name="email"
              type="email"
              required
              value={credentials.email}
              onChange={handleChange}
              className="min-h-11 w-full px-4 py-2 border border-border-default rounded-lg bg-surface-page text-on-surface focus:border-primary"
              placeholder="admin@aswan-university.edu"
              disabled={isLoading}
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-on-surface mb-2">
              كلمة المرور
            </label>
            <input
              id="password"
              name="password"
              type="password"
              required
              value={credentials.password}
              onChange={handleChange}
              className="min-h-11 w-full px-4 py-2 border border-border-default rounded-lg bg-surface-page text-on-surface focus:border-primary"
              placeholder="••••••••"
              disabled={isLoading}
            />
          </div>

          <button
            type="submit"
            disabled={isLoading || !credentials.email || !credentials.password}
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
