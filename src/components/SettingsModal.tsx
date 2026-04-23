import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { User, Bell, Moon, LogOut } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useTheme } from '@/hooks/useTheme'

interface SettingsModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SettingsModal({ open, onOpenChange }: SettingsModalProps) {
  const { theme, toggleTheme } = useTheme()

  const handleLogout = () => {
    useAuthStore.getState().logout()
    onOpenChange(false)
    window.location.reload()
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-background border-border text-foreground max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl">Настройки</DialogTitle>
        </DialogHeader>

        <div className="py-6 space-y-6">
          {/* Профиль пользователя */}
          <div className="flex items-center gap-4 p-4 bg-card rounded-2xl border border-border">
            <Avatar className="h-16 w-16">
              <AvatarFallback className="bg-primary text-primary-foreground text-3xl">ТК</AvatarFallback>
            </Avatar>
            <div>
              <p className="text-xl font-semibold text-foreground">Тимур Ковалёв</p>
              <p className="text-muted-foreground">@t0kkaaa</p>
              <button className="text-primary text-sm mt-1 hover:underline">
                Изменить профиль
              </button>
            </div>
          </div>

          {/* Список настроек */}
          <div className="space-y-1">
            <button className="w-full flex items-center gap-4 px-4 py-3 hover:bg-accent rounded-xl transition-colors text-left text-foreground">
              <User size={22} className="text-muted-foreground" />
              <span>Личный кабинет</span>
            </button>

            <button className="w-full flex items-center gap-4 px-4 py-3 hover:bg-accent rounded-xl transition-colors text-left text-foreground">
              <Bell size={22} className="text-muted-foreground" />
              <span>Уведомления</span>
            </button>

            <button
              onClick={toggleTheme}
              className="w-full flex items-center gap-4 px-4 py-3 hover:bg-accent rounded-xl transition-colors text-left text-foreground"
            >
              <Moon size={22} className="text-muted-foreground" />
              <span>Тёмная тема</span>
              <div className={`ml-auto text-xs px-2 py-0.5 rounded ${
                theme === 'dark' ? 'bg-emerald-600 text-white' : 'bg-muted text-muted-foreground'
              }`}>
                {theme === 'dark' ? 'Вкл' : 'Выкл'}
              </div>
            </button>

            <div className="h-px bg-border my-4" />

            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-4 px-4 py-3 hover:bg-destructive/10 text-destructive rounded-xl transition-colors text-left"
            >
              <LogOut size={22} />
              <span>Выйти из аккаунта</span>
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}