import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Chat, Message } from '@/types'
import chatApi from '@/api/chatApi'
import { useAuthStore } from './authStore'

interface ChatStore {
  chats: Chat[]
  messages: Record<string, Message[]>
  selectedChatId: string | null
  isConnected: boolean
  historyLoading: Record<string, boolean>
  hasMoreHistory: Record<string, boolean>
  initialFetched: Record<string, boolean>
  fetchHistory: (chatId: string, limit: number, beforeId?: number) => Promise<void>
  setSelectedChat: (chatId: string) => void
  addChat: (chat: Chat) => void
  sendMessage: () => void
  sendFile: () => void
  addMessage: (chatId: string, message: Message) => void
  markAsRead: (chatId: string) => void
  updateMessage: (chatId: string, messageId: number, updates: Partial<Message>) => void
  setConnectionStatus: (status: boolean) => void
  setChats: (chats: Chat[]) => void
  updateLastMessage: (chatId: string, message: Message) => void
}

export const useChatStore = create<ChatStore>()(
  persist(
    (set, get) => ({
      chats: [],
      messages: {},
      selectedChatId: null,
      isConnected: false,
      historyLoading: {},
      hasMoreHistory: {},
      initialFetched: {},

      fetchHistory: async (chatId: string, limit: number, beforeId?: number) => {
        if (get().historyLoading[chatId]) return

        set(state => ({ historyLoading: { ...state.historyLoading, [chatId]: true } }))

        try {
          const authToken = useAuthStore.getState().accessToken
          const response = await chatApi.getChatHistory(chatId, authToken, limit, beforeId)

          const descMessages = response.messages
          const ascMessages = [...descMessages].reverse()

          const mapped = ascMessages.map((m: any) => ({
            id: m.id,
            chatId: m.chat_id,
            text: m.content,
            isMine: m.user_id === useAuthStore.getState().user?.id,
            time: new Date(m.created_at).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit'
            }),
          }))

          set(state => {
            const current = state.messages[chatId] || []
            let newMessages: Message[]

            if (!beforeId) {
              newMessages = mapped
            } else {
              newMessages = [...mapped, ...current]
            }

            return {
              messages: { ...state.messages, [chatId]: newMessages },
              hasMoreHistory: {
                ...state.hasMoreHistory,
                [chatId]: response.has_more
              },
              initialFetched: { ...state.initialFetched, [chatId]: true },
            }
          })

        } catch (err) {
          console.error('History fetching error:', err)
        } finally {
          set(state => ({ historyLoading: { ...state.historyLoading, [chatId]: false } }))
        }
      },

      setConnectionStatus: (status) => set({ isConnected: status }),
      setChats: (chats) => set({ chats }),

      addChat: (chat) => {
        set((state) => ({
          chats: [...state.chats, chat]
        }))
      },

      setSelectedChat: (chatId) => {
        set({ selectedChatId: chatId })
        get().markAsRead(chatId)
      },

      updateMessage: (chatId, messageId, updates) => {
        set((state) => ({
          messages: {
            ...state.messages,
            [chatId]: state.messages[chatId]?.map(msg =>
              msg.id === messageId ? { ...msg, ...updates } : msg
            ) || []
          }
        }))
      },

      sendMessage: () => {},
      sendFile: () => {},

      addMessage: (chatId, message) => {
        set((state) => ({
          messages: {
            ...state.messages,
            [chatId]: [...(state.messages[chatId] || []), message]
          }
        }))
        get().updateLastMessage(chatId, message)
      },

      updateLastMessage: (chatId, message) => {
        set((state) => ({
          chats: state.chats.map(chat =>
            chat.id === chatId
              ? {
                  ...chat,
                  lastMessage: message.text || (message.file ? 'Файл' : ''),
                  time: message.time
                }
              : chat
          )
        }))
      },

      markAsRead: (chatId) => {
        set((state) => ({
          chats: state.chats.map(chat =>
            chat.id === chatId ? { ...chat, unread: 0 } : chat
          )
        }))
      },
    }),
    {
      name: 'chat-storage',
      partialize: (state) => ({
        chats: state.chats,
      }),
    }
  )
)