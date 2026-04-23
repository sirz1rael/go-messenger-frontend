// src/api/authApi.ts
import axios from 'axios'

const API_URL = 'http://localhost:8080/api/v1' // Убрали /auth, так как эндпоинты могут быть на разных уровнях

export interface RegisterRequest {
  phone_number: string
  password: string
  username: string
}

export interface LoginRequest {
  phone_number: string
  password: string
}

export interface AuthResponse {
  id: string
  public_id: string
  access_token: string
  refresh_token: string
}

export const authApi = {
  register: async (data: RegisterRequest): Promise<AuthResponse> => {
    const response = await axios.post(`${API_URL}/auth/register`, data)
    return response.data
  },

  login: async (data: LoginRequest): Promise<AuthResponse> => {
    const response = await axios.post(`${API_URL}/auth/login`, data)
    return response.data
  },

  me: async (token: string): Promise<{ user_id: string }> => {
    const response = await axios.get(`${API_URL}/protected/me`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      // Важно: отключаем автоматическую обработку ошибок, чтобы ловить 401 вручную
      validateStatus: (status) => status < 500,
    })
    
    if (response.status !== 200) {
      throw new Error(response.data?.error || 'Auth check failed')
    }
    
    return response.data
  },
}