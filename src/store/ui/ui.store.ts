import { create } from 'zustand'

interface ToastMessage {
  id: string
  message: string
  type: 'success' | 'error' | 'warning' | 'info'
}

interface UIState {
  sidebarOpen: boolean
  modalOpen: boolean
  modalContent: React.ReactNode | null
  toastMessages: ToastMessage[]
  isDarkMode: boolean
  language: 'ar' | 'en'
}

interface UIActions {
  setSidebarOpen: (open: boolean) => void
  setModalOpen: (open: boolean, content?: React.ReactNode | null) => void
  addToast: (message: string, type?: 'success' | 'error' | 'warning' | 'info') => void
  removeToast: (id: string) => void
  clearToasts: () => void
  toggleDarkMode: () => void
  setLanguage: (lang: 'ar' | 'en') => void
}

type UIStore = UIState & UIActions

const initialState: UIState = {
  sidebarOpen: false,
  modalOpen: false,
  modalContent: null,
  toastMessages: [],
  isDarkMode: false,
  language: 'ar',
}

export const useUIStore = create<UIStore>()((set: (partial: Partial<UIStore> | ((state: UIStore) => Partial<UIStore>)) => void) => ({
  ...initialState,

  setSidebarOpen: (sidebarOpen: boolean) => set({ sidebarOpen }),
  setModalOpen: (modalOpen: boolean, modalContent: React.ReactNode | null = null) => set({ modalOpen, modalContent }),
  addToast: (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    const id = Math.random().toString(36).slice(2)
    set((state: UIStore) => ({
      toastMessages: [...state.toastMessages, { id, message, type }],
    }))
    setTimeout(() => {
      set((state: UIStore) => ({
        toastMessages: state.toastMessages.filter((t: ToastMessage) => t.id !== id),
      }))
    }, 5000)
  },
  removeToast: (id: string) => set((state: UIStore) => ({
    toastMessages: state.toastMessages.filter((t: ToastMessage) => t.id !== id),
  })),
  clearToasts: () => set({ toastMessages: [] }),
  toggleDarkMode: () => set((state: UIStore) => ({ isDarkMode: !state.isDarkMode })),
  setLanguage: (language: 'ar' | 'en') => set({ language }),
}))