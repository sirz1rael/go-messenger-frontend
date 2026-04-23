import api from './client'
import { Chat, ChatHistoryResponse } from '@/types'

export const chatApi = {
  getMyChats: async (token: string): Promise<Chat[]> => {
    const response = await api.get('/chats/my', {
      headers: { Authorization: `Bearer ${token}` },
    })
    return response.data
  },

  getOrCreatePrivate: async (targetUserId: string, token: string | null): Promise<{ chat_id: string }> => {
    const response = await api.post('/chats/private', { target_user_id: targetUserId }, {
      headers: { Authorization: `Bearer ${token}` },
    })
    return response.data
  },

  // 🔥 ОБНОВЛЕНО: возвращаем ChatHistoryResponse
  getChatHistory: async (
    chatId: string, 
    token: string | null,
    limit: number, 
    beforeId?: number | null
  ): Promise<ChatHistoryResponse> => {
    const queryParams: Record<string, any> = { limit }
    if (beforeId && beforeId > 0) {
      queryParams.before = beforeId
    }

    const response = await api.get(`/chats/${chatId}/messages`, {
      params: queryParams,
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
    })

    return response.data as ChatHistoryResponse
  },
}

export default chatApi