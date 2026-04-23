// src/components/ChatList.tsx
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import { useChatStore } from '@/store/chatStore'
import { Chat } from '@/types'

export function ChatList() {
  const { chats, selectedChatId, setSelectedChat, markAsRead } = useChatStore()

  const handleSelectChat = (chatId: string) => {
    setSelectedChat(chatId)
    markAsRead(chatId)
  }

  // Пустое состояние
  if (chats.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-[calc(100vh-140px)] text-muted-foreground p-4">
        <p className="text-sm text-center">Нет чатов</p>
        <p className="text-xs text-center mt-1">Создайте новый чат, чтобы начать общение</p>
      </div>
    )
  }

  return (
    <ScrollArea className="h-[calc(100vh-140px)]">
      <div className="space-y-1 p-2">
        {chats.map((chat: Chat) => (
          <div
            key={chat.id}
            onClick={() => handleSelectChat(chat.id)}
            className={`flex gap-3 px-4 py-3.5 mx-2 rounded-2xl cursor-pointer transition-all hover:bg-accent ${
              selectedChatId === chat.id ? 'bg-accent' : ''
            }`}>
            <Avatar className="h-12 w-12 flex-shrink-0">
              <AvatarFallback className="bg-primary text-primary-foreground">
                {chat.name.slice(0, 2)}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 min-w-0 flex flex-col gap-0.5">
              <div className="flex justify-between items-center">
                <p className="font-medium text-foreground truncate pr-2">{chat.name}</p>
                <span className="text-xs text-muted-foreground whitespace-nowrap">{chat.time}</span>
              </div>
              <div className="flex justify-between items-center">
                <p className="text-sm text-muted-foreground truncate pr-8">
                  {chat.last_message.length > 30 ? `${chat.last_message.slice(0, 25)}...` : chat.last_message}
                </p>
                {chat.unread > 0 && (
                  <Badge className="bg-primary text-primary-foreground text-xs font-medium px-2 min-w-[20px] h-5 flex items-center justify-center">
                    {chat.unread}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </ScrollArea>
  )
}