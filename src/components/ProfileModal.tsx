// src/components/ProfileModal.tsx
import { useEffect, useRef } from 'react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Edit, Camera, Loader2 } from 'lucide-react'
import { useUserStore } from '@/store/userStore'

interface ProfileModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ProfileModal({ open, onOpenChange }: ProfileModalProps) {
  const { user, isProfileLoading, fetchProfile } = useUserStore()
  const hasFetchedRef = useRef(false)

  useEffect(() => {
    if (!open) {
      hasFetchedRef.current = false
      return
    }
    if (!hasFetchedRef.current && !isProfileLoading && (!user || !user.public_id)) {
      hasFetchedRef.current = true
      fetchProfile()
    }
  }, [open, isProfileLoading, fetchProfile, user])

  const displayName = user?.display_name || 'Безымянный'
  const handle = `@${user?.public_id}`
  const about = user?.bio || 'Пока ничего не написал о себе'

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      // await uploadAvatar(file)
    } catch (err) {
      console.error('Avatar upload failed:', err)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-background border-border text-foreground max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl">Профиль</DialogTitle>
        </DialogHeader>

        <div className="flex flex-col items-center py-6">
          {/* Аватар */}
          <div className="relative mb-6 group">
            <Avatar className="h-28 w-28 ring-4 ring-border">
              {user?.avatar_url ? (
                <AvatarImage src={user.avatar_url} alt={displayName} />
              ) : (
                <AvatarFallback className="bg-primary text-primary-foreground text-5xl">
                  {displayName.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              )}
            </Avatar>
            
            <label className="absolute bottom-1 right-1 bg-card hover:bg-accent p-2 rounded-full border border-border transition-colors cursor-pointer">
              <Camera size={18} className="text-muted-foreground" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleAvatarChange}
                disabled={isProfileLoading}
              />
            </label>

            {isProfileLoading && (
              <div className="absolute inset-0 bg-background/80 rounded-full flex items-center justify-center">
                <Loader2 className="animate-spin text-foreground" size={24} />
              </div>
            )}
          </div>

          <h2 className="text-2xl font-semibold mb-1 text-foreground">
            {isProfileLoading && !user?.display_name ? 'Загрузка...' : displayName}
          </h2>
          <p className="text-muted-foreground mb-6">{handle}</p>

          {/* Информация */}
          <div className="w-full space-y-4">
            <div className="bg-card rounded-2xl p-4 border border-border">
              <p className="text-sm text-muted-foreground mb-1">Статус</p>
              <p className="text-foreground">
                {user?.status ? '🟢 В сети' : '⚪ Не в сети'}
              </p>
            </div>

            <div className="bg-card rounded-2xl p-4 border border-border">
              <p className="text-sm text-muted-foreground mb-1">О себе</p>
              <p className="text-foreground">{about}</p>
            </div>

            {user?.phone_number && (
              <div className="bg-card rounded-2xl p-4 border border-border">
                <p className="text-sm text-muted-foreground mb-1">Телефон</p>
                <p className="text-foreground">{user.phone_number}</p>
              </div>
            )}
          </div>

          <Button 
            className="w-full mt-8 h-12 bg-primary hover:bg-primary/90 text-primary-foreground"
            onClick={() => console.log('Edit profile clicked')}
            disabled={isProfileLoading}
          >
            {isProfileLoading ? (
              <Loader2 className="animate-spin mr-2" size={20} />
            ) : (
              <Edit size={20} className="mr-2" />
            )}
            Редактировать профиль
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}