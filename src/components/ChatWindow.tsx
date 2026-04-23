// src/components/ChatWindow.tsx
import { useState, useRef, useEffect } from 'react'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { SendHorizontal, Paperclip, Bookmark, WifiOff } from 'lucide-react'
import { useChatStore } from '@/store/chatStore'
import { MessageContextMenu } from './MessageContextMenu'
import { ImageUploadModal } from './ImageUploadModal'
import { MessageBubble } from './MessageBubble'
import { Chat, Message } from '@/types'
import { getLinkPreview } from '@/services/linkPreview'
import { sendMessageViaWS } from '@/services/websocket'

export function ChatWindow() {
  const [newMessage, setNewMessage] = useState('')
  const [contextMenu, setContextMenu] = useState<{ message: Message; x: number; y: number } | null>(null)
  const [imageToUpload, setImageToUpload] = useState<File | null>(null)

  const messagesEndRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const scrollRef = useRef<HTMLDivElement>(null)
  const sentinelRef = useRef<HTMLDivElement>(null)
  const prevScrollHeight = useRef(0)
  const prevScrollTop = useRef(0)
  const isRestoringScroll = useRef(false)
  const lastMessageIdRef = useRef<number | null>(null)

  const {
    fetchHistory, historyLoading, initialFetched,
    selectedChatId, messages: messagesMap,
    addMessage, updateMessage, isConnected, chats
  } = useChatStore()
  
  // 🔥 Безопасное получение данных текущего чата
  const currentChat = selectedChatId 
    ? chats.find((c: Chat) => c.id === selectedChatId)?.name || 'Чат'
    : ''
  const currentChatSlice = selectedChatId 
    ? (chats.find((c: Chat) => c.id === selectedChatId)?.name || '??').slice(0, 2).toUpperCase()
    : '??'
  const currentMessages = selectedChatId !== null ? messagesMap[selectedChatId] || [] : []

  // 1. Основная загрузка истории при выборе чата
  useEffect(() => {
    if (!selectedChatId) return
    if (!initialFetched[selectedChatId] && !historyLoading[selectedChatId]) {
      fetchHistory(selectedChatId, 120)
    }
  }, [selectedChatId, initialFetched, historyLoading, fetchHistory])

  // 2. Infinite scroll (sentinel)
  useEffect(() => {
    if (!selectedChatId || !scrollRef.current || !sentinelRef.current) return

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return

      const state = useChatStore.getState()
      const loading = state.historyLoading[selectedChatId]
      const hasMore = state.hasMoreHistory[selectedChatId] ?? false

      if (loading || !hasMore) return

      const msgs = state.messages[selectedChatId] || []
      if (msgs.length === 0) return

      const oldestId = msgs[0].id

      prevScrollHeight.current = scrollRef.current!.scrollHeight
      prevScrollTop.current = scrollRef.current!.scrollTop
      isRestoringScroll.current = true

      fetchHistory(selectedChatId, 30, oldestId)
    }, {
      root: scrollRef.current,
      rootMargin: '600px 0px 100px 0px',
      threshold: 0.1
    })

    observer.observe(sentinelRef.current)
    return () => observer.disconnect()
  }, [selectedChatId, fetchHistory])

  // 3. Восстановление позиции скролла
  useEffect(() => {
    if (!isRestoringScroll.current || !scrollRef.current) return
    const newHeight = scrollRef.current.scrollHeight
    const diff = newHeight - prevScrollHeight.current
    scrollRef.current.scrollTop = prevScrollTop.current + diff
    prevScrollHeight.current = 0
    prevScrollTop.current = 0
    isRestoringScroll.current = false
  }, [currentMessages.length])

  // 4. Автоскролл вниз при новых сообщениях
  useEffect(() => {
    if (isRestoringScroll.current) return
    if (currentMessages.length > 0) {
      const latestId = currentMessages[currentMessages.length - 1].id
      if (latestId !== lastMessageIdRef.current) {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
        lastMessageIdRef.current = latestId
      }
    }
  }, [currentMessages.length, selectedChatId])

  const handleSendMessage = async () => {
    if (newMessage.trim() === '' || !selectedChatId) return
    const text = newMessage.trim()

    const tempMessage: Message = {
      id: Date.now(),
      chatId: selectedChatId,
      text,
      isMine: true,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }

    addMessage(selectedChatId, tempMessage)
    setNewMessage('')
    sendMessageViaWS(selectedChatId, text)

    const urlRegex = /^https?:\/\/.+/i
    if (urlRegex.test(text)) {
      try {
        const previewData = await getLinkPreview(text)
        if (previewData) {
          updateMessage(selectedChatId, tempMessage.id, { linkPreview: previewData })
        }
      } catch (e) {
        console.error("Failed to fetch link preview", e)
      }
    }
  }

  const handleSendFiles = (files: FileList) => {
    if (!selectedChatId) return
    Array.from(files).forEach(file => {
      if (file.type.startsWith('image/')) {
        setImageToUpload(file)
      } else {
        const newMsg: Message = {
          id: Date.now(),
          chatId: selectedChatId,
          text: `${file.name}`,
          isMine: true,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          file: { name: file.name, type: file.type, size: file.size }
        }
        addMessage(selectedChatId, newMsg)
      }
    })
  }

  const handleImageWithCaption = (caption: string) => {
    if (!imageToUpload || !selectedChatId) return
    const previewUrl = URL.createObjectURL(imageToUpload)

    const newMsg: Message = {
      id: Date.now(),
      chatId: selectedChatId,
      text: caption,
      isMine: true,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      file: {
        name: imageToUpload.name,
        type: imageToUpload.type,
        size: imageToUpload.size,
        previewUrl,
      }
    }

    addMessage(selectedChatId, newMsg)
    setImageToUpload(null)
  }

  const handleContextMenu = (e: React.MouseEvent, message: Message) => {
    e.preventDefault()
    const rect = e.currentTarget.getBoundingClientRect()
    setContextMenu({
      message,
      x: rect.right - 20,
      y: rect.top + 8,
    })
  }

  const closeContextMenu = () => setContextMenu(null)

  // 🔥 Пустой экран — темизированный
  if (!selectedChatId) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-background text-muted-foreground">
        <Bookmark size={48} className="mb-4 opacity-50" />
        <p>Выберите чат, чтобы начать общение</p>
      </div>
    )
  }

  return (
    <div
      className="flex-1 flex flex-col bg-background relative h-full transition-colors duration-200"
      onContextMenu={(e) => e.preventDefault()}
      onDragOver={(e) => e.preventDefault()}
      onDrop={(e) => {
        e.preventDefault()
        if (e.dataTransfer.files.length > 0) handleSendFiles(e.dataTransfer.files)
      }}
    >
      {/* 🔥 HEADER — полностью темизирован */}
      <div className="h-16 border-b border-border flex items-center px-6 bg-card/50 backdrop-blur-sm flex-shrink-0 transition-colors duration-200">
        <div className="flex items-center gap-3">
          {selectedChatId === "saved-messages-local" ? (
            <div className="h-10 w-10 rounded-full bg-primary flex items-center justify-center">
              <Bookmark size={20} className="text-primary-foreground" />
            </div>
          ) : (
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-primary text-primary-foreground">
                {currentChatSlice}
              </AvatarFallback>
            </Avatar>
          )}
          <div>
            <p className="font-semibold text-foreground">{currentChat}</p>
            <div className="flex items-center gap-2">
              {!isConnected && (
                <div className="flex items-center gap-1 text-xs text-destructive">
                  <WifiOff size={12} />
                  <span>Нет соединения</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-4 bg-background min-h-0 custom-scrollbar">
        <div ref={sentinelRef} className="h-1 w-full" />

        {historyLoading[selectedChatId] && (
          <div className="flex justify-center py-3">
            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary" />
          </div>
        )}

        {currentMessages.map((msg: Message) => (
          <div key={msg.id} className={`flex ${msg.isMine ? 'justify-end' : 'justify-start'}`}>
            <MessageBubble message={msg} onContextMenu={(e) => handleContextMenu(e, msg)} />
          </div>
        ))}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 bg-card border-t border-border flex-shrink-0 transition-colors duration-200">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-foreground h-11 w-11"
            onClick={() => fileInputRef.current?.click()}
          >
            <Paperclip size={24} />
          </Button>

          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && handleSendMessage()}
            placeholder="Напишите сообщение..."
            className="flex-1 bg-background border-border focus-visible:ring-1 focus-visible:ring-primary text-foreground placeholder:text-muted-foreground text-base py-6 px-6 rounded-3xl"
          />

          <Button
            onClick={handleSendMessage}
            disabled={!newMessage.trim()}
            className={`h-12 w-12 rounded-full flex items-center justify-center transition-all flex-shrink-0 ${
              newMessage.trim() 
                ? 'bg-primary hover:bg-primary/90 text-primary-foreground' 
                : 'bg-muted text-muted-foreground cursor-not-allowed'
            }`}
          >
            <SendHorizontal size={24} />
          </Button>
        </div>
      </div>

      <input
        type="file"
        ref={fileInputRef}
        className="hidden"
        multiple
        accept="image/*,.pdf,.doc,.docx,.txt"
        onChange={(e) => e.target.files && handleSendFiles(e.target.files)}
      />

      {imageToUpload && (
        <ImageUploadModal
          open={true}
          onClose={() => setImageToUpload(null)}
          file={imageToUpload}
          onSend={handleImageWithCaption}
        />
      )}

      {contextMenu && (
        <MessageContextMenu
          message={contextMenu.message}
          position={{ x: contextMenu.x, y: contextMenu.y }}
          onClose={closeContextMenu}
          onReply={(msg) => console.log("Ответить: ", msg.text)}
          onForward={(msg) => console.log("Переслать: ", msg.text)}
          onEdit={contextMenu.message.isMine ? (msg) => console.log("Редактировать: ", msg.text) : undefined}
          onDelete={contextMenu.message.isMine ? (msg) => console.log("Удалить: ", msg.id) : undefined}
          onCopy={(msg) => navigator.clipboard.writeText(msg.text || '')}
        />
      )}
    </div>
  )
}