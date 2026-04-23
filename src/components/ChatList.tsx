// src/components/ChatList.tsx
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { ScrollArea } from '@/components/ui/scroll-area'
import ChatContextMenu from './ChatContextMenu'
import { useChatStore } from '@/store/chatStore'
import { Chat } from '@/types'
import { useState } from 'react'

export function ChatList() {
  const { chats, selectedChatId, setSelectedChat, markAsRead, archiveChat, togglePin, toggleMute, markAsUnread, clearHistory, deleteChat } = useChatStore()
  
  const [contextMenu, setContextMenu] = useState<{
    visible: boolean
    x: number
    y: number
    chatId: string | null
  }>({
    visible: false,
    x: 0,
    y: 0,
    chatId: null
  })

  const handleSelectChat = (chatId: string) => {
    setSelectedChat(chatId)
    markAsRead(chatId)
  }

  const handleContextMenu = (e: React.MouseEvent, chatId: string) => {
    e.preventDefault()
    e.stopPropagation()
    setContextMenu({
      visible: true,
      x: e.clientX,
      y: e.clientY,
      chatId
    })
  }

  const handleCloseContextMenu = () => {
    setContextMenu(prev => ({ ...prev, visible: false }))
  }

  const handleAction = (action: string, payload?: any) => {
    if (!contextMenu.chatId) return

    switch (action) {
      case 'archive':
        archiveChat(contextMenu.chatId)
        break
      case 'pin':
        togglePin(contextMenu.chatId)
        break
      case 'mute':
        toggleMute(contextMenu.chatId, payload)
        break
      case 'unmute':
        toggleMute(contextMenu.chatId)
        break
      case 'markUnread':
        markAsUnread(contextMenu.chatId)
        break
      case 'clearHistory':
        clearHistory(contextMenu.chatId, payload)
        break
      case 'delete':
        deleteChat(contextMenu.chatId)
        break
    }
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
    <>
      <ScrollArea className="h-[calc(100vh-140px)]">
        <div className="space-y-1 p-2">
          {chats.map((chat: Chat) => (
            <div
              key={chat.id}
              onClick={() => handleSelectChat(chat.id)}
              onContextMenu={(e) => handleContextMenu(e, chat.id)}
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
      
      {contextMenu.visible && contextMenu.chatId && (
        <ChatContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={handleCloseContextMenu}
          chatId={contextMenu.chatId}
          isPinned={chats.find(c => c.id === contextMenu.chatId)?.isPinned}
          isMuted={chats.find(c => c.id === contextMenu.chatId)?.isMuted}
          muteUntil={chats.find(c => c.id === contextMenu.chatId)?.muteUntil}
          onAction={handleAction}
        />
      )}
    </>
  )
}
