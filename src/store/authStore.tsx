// src/store/authStore.ts
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { authApi, AuthResponse } from '@/api/authApi'
import { chatApi } from '@/api/chatApi';
import { useChatStore } from './chatStore';
import { useUserStore } from './userStore';

interface AuthState {
  user: { id: string; publicId: string } | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean

  login: (data: AuthResponse) => void
  logout: () => void
  checkAuth: () => Promise<void>
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,

      login: (data) => {
        set({
          user: { id: data.id, publicId: data.public_id },
          accessToken: data.access_token,
          refreshToken: data.refresh_token,
          isAuthenticated: true,
        })

        Promise.all([
          chatApi.getMyChats(data.access_token)
            .then(chats => useChatStore.getState().setChats(chats))
            .catch(err => console.error('Failed to load chats:', err)),
          useUserStore.getState().fetchProfile() 
        ])
      },

      logout: () => {
        set({
          user: null,
          accessToken: null,
          refreshToken: null,
          isAuthenticated: false,
        })
      },

      checkAuth: async () => {
        const { accessToken } = get()
        if (!accessToken) {
          set({ isAuthenticated: false })
          return
        }

        try {
          await authApi.me(accessToken)
          set({ isAuthenticated: true })

          await Promise.all([
            useUserStore.getState().fetchProfile(),
            chatApi.getMyChats(accessToken)
              .then(chats => useChatStore.getState().setChats(chats))
              .catch(err => console.error('Failed to load chats:', err))
          ])
        } catch (error) {
          console.error('Auth check failed:', error)
          set({
            isAuthenticated: false,
            accessToken: null,
            refreshToken: null,
            user: null
          })
        }
      },
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        user: state.user,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
)