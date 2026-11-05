import { create } from 'zustand'
import { AdminSession } from '@/features/auth/lib/auth.types'

interface AuthState {
  user: AdminSession | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
}

interface AuthActions {
  setUser: (user: AdminSession | null) => void
  setIsAuthenticated: (isAuthenticated: boolean) => void
  setLoading: (loading: boolean) => void
  setError: (error: string | null) => void
  reset: () => void
}

type AuthStore = AuthState & AuthActions

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
}

export const useAuthStore = create<AuthStore>()((set: (partial: Partial<AuthStore> | ((state: AuthStore) => Partial<AuthStore>)) => void) => ({
  ...initialState,

  setUser: (user: AdminSession | null) => set({ user, isAuthenticated: !!user, isLoading: false, error: null }),
  setIsAuthenticated: (isAuthenticated: boolean) => set({ isAuthenticated }),
  setLoading: (isLoading: boolean) => set({ isLoading }),
  setError: (error: string | null) => set({ error, isLoading: false }),
  reset: () => set(initialState),
}))