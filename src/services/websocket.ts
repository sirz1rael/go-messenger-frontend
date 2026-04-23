// src/services/websocket.ts
import { useAuthStore } from '@/store/authStore'
import { useChatStore } from '@/store/chatStore'
import { Message } from '@/types'

const WS_BASE_URL = 'ws://localhost:8080/ws'

let socket: WebSocket | null = null
let reconnectInterval: number | null = null

export const connectWebSocket = (token?: string) => {
  const authToken = token || useAuthStore.getState().accessToken
  
  if (!authToken) {
    console.warn('WebSocket: No token provided')
    return
  }

  if (socket?.readyState === WebSocket.OPEN) {
    return
  }

  const wsUrl = `${WS_BASE_URL}?token=${authToken}`
  console.log('WebSocket: Connecting...')

  try {
    socket = new WebSocket(wsUrl)

    socket.onopen = () => {
      console.log('✅ WebSocket connected')
      useChatStore.getState().setConnectionStatus?.(true)
      if (reconnectInterval) {
        clearInterval(reconnectInterval)
        reconnectInterval = null
      }
    }

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data)
        handleSocketMessage(data)
      } catch (error) {
        console.error('Error parsing WS message:', error)
      }
    }

    socket.onclose = (event) => {
      console.log(`❌ WebSocket disconnected. Code: ${event.code}`)
      useChatStore.getState().setConnectionStatus?.(false)
      
      // Реконнект только если пользователь авторизован
      if (useAuthStore.getState().isAuthenticated && !reconnectInterval) {
        reconnectInterval = window.setInterval(() => {
          const currentToken = useAuthStore.getState().accessToken
          if (currentToken) {
            connectWebSocket(currentToken)
          } else {
            disconnectWebSocket()
          }
        }, 3000)
      }
    }

    socket.onerror = (error) => {
      console.error('WebSocket error:', error)
      useChatStore.getState().setConnectionStatus?.(false)
    }
  } catch (err) {
    console.error('Failed to create WebSocket:', err)
  }
}

const handleSocketMessage = (data: any) => {
  const { addMessage } = useChatStore.getState()
  const currentUserId = useAuthStore.getState().user?.id

  if (data.id && data.chat_id && data.content) {
    const newMsg: Message = {
      id: data.id,
      chatId: data.chat_id,
      text: data.content,
      isMine: data.user_id === currentUserId,
      time: new Date(data.created_at).toLocaleTimeString([], { 
        hour: '2-digit', 
        minute: '2-digit' 
      })
    }
    addMessage(data.chat_id, newMsg)
  }
}

export const sendMessageViaWS = (chatId: string, text: string) => {
  if (socket?.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({
      type: "chat",
      chat_id: chatId,
      content: text
    }))
  } else {
    console.warn('WebSocket not open')
  }
}

export const disconnectWebSocket = () => {
  if (socket) {
    socket.close()
    socket = null
  }
  if (reconnectInterval) {
    clearInterval(reconnectInterval)
    reconnectInterval = null
  }
}