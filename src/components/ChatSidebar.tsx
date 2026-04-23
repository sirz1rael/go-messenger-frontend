import { useState } from 'react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
// import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Search, Plus, Settings } from 'lucide-react'

import { ChatList } from './ChatList'
import { SettingsModal } from './SettingsModal'
import { ProfileModal } from './ProfileModal'

import { CreateChatModal } from './CreateChatModal'
import { AuthSuccessModal } from './AuthSuccessModal'
import { useUserStore } from '@/store/userStore'


export function ChatSidebar() {
  const [width, setWidth] = useState(360)
  const [profileOpen, setProfileOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [createChatOpen, setCreateChatOpen] = useState(false)
  const [authSuccessOpen, setAuthSuccessOpen] = useState(false)

  const {
    user
  } = useUserStore()


  const displayName = user?.display_name || 'Безымянный'
  const handle = `@${user?.public_id}`

  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault()
    const startX = e.clientX
    const startWidth = width

    const onMouseMove = (moveEvent: MouseEvent) => {
      const newWidth = startWidth + (moveEvent.clientX - startX)
      if (newWidth > 300 && newWidth < 520) {
        setWidth(newWidth)
      }
    }

    const onMouseUp = () => {
      document.removeEventListener('mousemove', onMouseMove)
      document.removeEventListener('mouseup', onMouseUp)
    }

    document.addEventListener('mousemove', onMouseMove)
    document.addEventListener('mouseup', onMouseUp)
  }

  return (
    <>
      <div
        className="border-r border-border bg-background flex flex-col relative flex-shrink-0" style={{ width: `${width}px` }}
      >
        {/* Header */}
        <div className="p-4 border-b border-border flex items-center justify-between">
          <h2 className="text-xl font-semibold text-foreground">Чаты</h2>
          <button className="p-2 hover:bg-zinc-800 rounded-full transition-colors">
            <Plus
              size={20}
              className="cursor-pointer hover:text-blue-400 transition-colors"
              onClick={() => setCreateChatOpen(true)}
            />
          </button>
        </div>

        {/* Search */}
        <div className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 text-zinc-500" size={18} />
            <input
              type="text"
              placeholder="Поиск чатов..."
              className="w-full bg-card border border-border pl-10 py-2.5 rounded-xl text-sm focus:outline-none focus:border-primary text-foreground placeholder:text-muted-foreground"
            />
          </div>
        </div>

        {/* Список чатов */}
        <ChatList />

        {/* Нижняя панель профиля */}
        <div className="border-t border-border bg-card p-3 flex items-center gap-3">
          <Avatar
            className="h-10 w-10 flex-shrink-0 cursor-pointer"
            onClick={() => setProfileOpen(true)}
          >
            <AvatarFallback className="bg-violet-600 text-white font-medium">ТК</AvatarFallback>
          </Avatar>

          <div
            className="flex-1 min-w-0 cursor-pointer"
            onClick={() => setProfileOpen(true)}
          >
            <p className="font-medium text-foreground truncate">{displayName}</p>
            <p className="text-xs text-muted-foreground">{handle}</p>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 text-muted-foreground hover:text-foreground hover:bg-accent"
            onClick={() => setSettingsOpen(true)}
          >
            <Settings size={20} />
          </Button>
        </div>

        {/* Resizer */}
        <div
          className="absolute right-0 top-0 bottom-0 w-1.5 bg-transparent hover:bg-blue-600 cursor-col-resize transition-colors"
          onMouseDown={handleMouseDown}
        />
      </div>

      {/* Модальные окна */}
      <ProfileModal open={profileOpen} onOpenChange={setProfileOpen} />
      <SettingsModal open={settingsOpen} onOpenChange={setSettingsOpen} />
      <CreateChatModal
        open={createChatOpen}
        onOpenChange={setCreateChatOpen}
      />
      <AuthSuccessModal
        open={authSuccessOpen}
        onOpenChange={setAuthSuccessOpen}
        onLogin={() => {
          window.location.href = '/login'
        }}
      />
    </>
  )
}