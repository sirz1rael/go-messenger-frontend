export interface Message {
  id: number 
  chatId: string
  text: string
  isMine: boolean
  time: string
  file?: {
    name: string
    type: string
    size?: number
    previewUrl?: string
  }
  linkPreview?: {
    url: string
    title?: string
    description?: string
    image?: string
  }
}

export interface Chat {
  id: string  
  name: string
  username?: string
  avatar?: string
  last_message: string
  time: string
  unread: number
  online?: boolean
}

export interface ChatHistoryResponse {
  map(arg0: (m: any) => { id: any; chatId: any; text: any; isMine: boolean; time: string }): unknown
  length: number
  messages: Message[]
  last_id?: number
  has_more: boolean
}

export interface UserProfile {
  id: string
  public_id: string
  email?: string
  display_name?: string
  phone_number: string
  avatar_url?: string
  bio?: string
  status?: string
  last_login?: string
  last_seen?: string
  is_verified?: boolean
  is_active?: boolean
  created_at?: string
  updated_at?: string
}