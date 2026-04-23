import { UserProfile } from "@/types"
import { create } from "zustand"
import { useAuthStore } from "./authStore"
import { userApi } from "@/api/userApi"
import { persist } from "zustand/middleware"

interface UserState {
  user: UserProfile | null
  isProfileLoading: boolean
  fetchProfile: () => Promise<void>
}

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      user: null,
      isProfileLoading: false,
      fetchProfile: async () => {
        if (get().isProfileLoading) return
        const accessToken = useAuthStore.getState().accessToken
        if (!accessToken) return

        set({ isProfileLoading: true })

        try {
          const profile = await userApi.getProfile(accessToken)
          set({ user: profile })
        } catch (err) {
          console.error('failed to fetch profile: ', err)
        } finally {
          set({ isProfileLoading: false })
        }
      }
    }),
    {
      name: 'user-storage',
      partialize: (state) => ({
        user: state.user ? {
          id: state.user.id,
          public_id: state.user.public_id
        } : null
      })
    }
  )
)