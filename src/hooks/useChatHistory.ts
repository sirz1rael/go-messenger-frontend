import { useEffect, useRef } from 'react'
import { useChatStore } from '@/store/chatStore'
import { Chat } from '@/types'

/**
 * Хук для загрузки истории сообщений чата
 * Автоматически загружает историю при выборе чата
 */
export function useChatHistory(chatId: string | null) {
  const {
    fetchHistory,
    historyLoading,
    initialFetched,
    hasMoreHistory,
    messages
  } = useChatStore()

  const currentMessages = chatId !== null ? messages[chatId] || [] : []
  const isLoading = chatId ? historyLoading[chatId] : false
  const hasMore = chatId ? hasMoreHistory[chatId] ?? false : false
  const isInitiallyLoaded = chatId ? initialFetched[chatId] : false

  // Автозагрузка при выборе чата
  useEffect(() => {
    if (!chatId) return
    if (!isInitiallyLoaded && !isLoading) {
      fetchHistory(chatId, 120)
    }
  }, [chatId, isInitiallyLoaded, isLoading, fetchHistory])

  return {
    messages: currentMessages,
    isLoading,
    hasMore,
    isInitiallyLoaded
  }
}

/**
 * Хук для получения данных текущего чата
 */
export function useCurrentChat(chatId: string | null) {
  const { chats } = useChatStore()
  
  if (!chatId) return null
  
  const chat = chats.find((c: Chat) => c.id === chatId)
  if (!chat) return null
  
  return {
    name: chat.name,
    avatar: chat.avatar,
    initials: chat.name.slice(0, 2).toUpperCase()
  }
}
