import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase } from '@/lib/supabase'
import type { User } from '@supabase/supabase-js'

interface AuthState {
  user: User | null
  userName: string | null
  isLoading: boolean
  isInitialized: boolean
  signInAnonymously: () => Promise<User | null>
  setUserName: (name: string) => void
  signOut: () => Promise<void>
  initialize: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      userName: null,
      isLoading: false,
      isInitialized: false,

      initialize: async () => {
        if (get().isInitialized) return

        set({ isLoading: true })

        try {
          const { data: { session } } = await supabase.auth.getSession()

          if (session?.user) {
            set({ user: session.user, isLoading: false, isInitialized: true })
          } else {
            await get().signInAnonymously()
            set({ isInitialized: true })
          }
        } catch (error) {
          console.error('Auth initialization error:', error)
          set({ isLoading: false, isInitialized: true })
        }

        supabase.auth.onAuthStateChange((_event, session) => {
          set({ user: session?.user || null })
        })
      },

      signInAnonymously: async () => {
        set({ isLoading: true })

        try {
          const { data, error } = await supabase.auth.signInAnonymously()

          if (error) throw error

          set({ user: data.user, isLoading: false })
          return data.user
        } catch (error) {
          console.error('Anonymous sign in error:', error)
          set({ isLoading: false })
          return null
        }
      },

      setUserName: (name: string) => {
        set({ userName: name })
      },

      signOut: async () => {
        await supabase.auth.signOut()
        set({ user: null, userName: null })
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ userName: state.userName }),
    }
  )
)
