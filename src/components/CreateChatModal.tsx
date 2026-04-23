import { useCallback, useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Search, UserPlus, Loader2 } from 'lucide-react'
import { useChatStore } from '@/store/chatStore'
import { useAuthStore } from '@/store/authStore'
import { chatApi } from '../api/chatApi'

interface User {
  id: string
  public_id: string
  display_name?: string
  avatar?: string
}

interface CreateChatModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value)

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay)
    return () => clearTimeout(handler)
  }, [value, delay])

  return debouncedValue
}

export function CreateChatModal({ open, onOpenChange }: CreateChatModalProps) {
  const token = useAuthStore((state) => state.accessToken)
  const [searchQuery, setSearchQuery] = useState('')
  const debouncedQuery = useDebounce(searchQuery, 300)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [creating, setCreating] = useState(false)

  const { addChat } = useChatStore()

  const searchUsers = useCallback(async (query: string) => {
    if (!query.trim()) {
      setUsers([])
      return
    }

    const authToken = token || localStorage.getItem('access_token')
    console.log('🔑 Auth token:', authToken ? 'PRESENT' : 'MISSING')

    if (!authToken) {
      console.error('❌ No auth token, aborting search')
      return
    }

    setLoading(true)
    try {
      console.log('🌐 Fetching:', `http://localhost:8080/api/v1/users/search?q=${query}`)

      const response = await fetch(
        `http://localhost:8080/api/v1/users/search?q=${encodeURIComponent(query)}&limit=20`,
        {
          headers: {
            'Authorization': `Bearer ${authToken}`,
            'Content-Type': 'application/json'
          }
        }
      )

      console.log('📡 Response status:', response.status)

      if (!response.ok) {
        if (response.status === 401) {
          console.warn('⚠️ Auth token expired')
          return
        }
        const error = await response.json()
        throw new Error(error.error || 'Search failed')
      }

      const data: User[] = await response.json()
      console.log('✅ Users found:', data.length)
      setUsers(data)

    } catch (error) {
      console.error('❌ Search error:', error)
    } finally {
      setLoading(false)
    }
  }, [token])

  // 🔥 Эффект только на debouncedQuery
  useEffect(() => {
    if (debouncedQuery.trim()) {
      searchUsers(debouncedQuery)
    } else {
      setUsers([])
    }
  }, [debouncedQuery, searchUsers])

  // 🔥 Создание чата
  const handleCreateChat = async () => {
    if (!selectedUser) return

    setCreating(true)
    try {
      const authToken = token || localStorage.getItem('access_token')

      const response
        = await chatApi.getOrCreatePrivate(selectedUser.id, authToken)

      addChat({
        id: response.chat_id,
        name: selectedUser.display_name || selectedUser.public_id,
        username: selectedUser.public_id,
        avatar: selectedUser.avatar,
        last_message: 'Начните общение',
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        unread: 0,
        online: false,
      })

      // Сброс и закрытие
      setSelectedUser(null)
      setSearchQuery('')
      setUsers([])
      onOpenChange(false)

    } catch (error) {
      console.error('Error creating chat:', error)
      // TODO: Показать тост с ошибкой
    } finally {
      setCreating(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-background border-border text-foreground sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Новый чат</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Поиск пользователей */}
          <div className="space-y-2">
            <Label>Найти пользователя</Label>
            <div className="relative">
              <Search className="absolute left-3 top-3 text-zinc-500" size={18} />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Введите имя или @никнейм..."
                className="pl-10 bg-card border-border focus:border-primary text-foreground placeholder:text-muted-foreground"
                disabled={loading || creating}
              />
            </div>
          </div>

          {/* Результаты поиска */}
          {searchQuery && (
            <ScrollArea className="h-48 rounded-md border border-zinc-700">
              {loading ? (
                <div className="flex items-center justify-center h-48 text-zinc-500">
                  <Loader2 className="animate-spin mr-2" size={18} />
                  Поиск...
                </div>
              ) : users.length > 0 ? (
                <div className="p-2 space-y-1">
                  {users.map((user) => (
                    <button
                      key={user.id}
                      onClick={() => setSelectedUser(user)}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl text-left transition-colors ${selectedUser?.id === user.id ? 'bg-primary/10 border border-primary' : 'hover:bg-accent'
                        }`}
                    >
                      <Avatar className="h-10 w-10">
                        <AvatarFallback className="bg-zinc-700">
                          {user.display_name?.slice(0, 2).toUpperCase() || user.public_id.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-foreground truncate">{user.display_name || user.public_id}</p>
                        <p className="text-xs text-muted-foreground">@{user.public_id}</p>
                      </div>
                      {selectedUser?.id === user.id && (
                        <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center">
                          <span className="text-white text-xs">✓</span>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex items-center justify-center h-48 text-zinc-500 text-sm">
                  Пользователи не найдены
                </div>
              )}
            </ScrollArea>
          )}

          {/* Выбранный пользователь */}
          {selectedUser && !searchQuery && (
            <div className="flex items-center gap-3 p-3 bg-zinc-800 rounded-xl">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-zinc-700">
                  {selectedUser.display_name?.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-white">{selectedUser.display_name}</p>
                <p className="text-xs text-zinc-500">@{selectedUser.public_id}</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="ml-auto h-8 w-8 text-zinc-400 hover:text-white"
                onClick={() => setSelectedUser(null)}
              >
                ×
              </Button>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={creating}>
            Отмена
          </Button>
          <Button
            onClick={handleCreateChat}
            disabled={!selectedUser || creating}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {creating ? (
              <>
                <Loader2 className="mr-2 animate-spin" size={18} />
                Создание...
              </>
            ) : (
              <>
                <UserPlus className="mr-2" size={18} />
                Создать чат
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}