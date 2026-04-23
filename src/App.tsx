// src/App.tsx
import { useEffect } from 'react'
import { useAuthStore } from '@/store/authStore'
import { AuthScreen } from '@/components/auth/AuthScreen'
import { ChatLayout } from '@/components/ChatLayout'
import { connectWebSocket, disconnectWebSocket } from '@/services/websocket'

function App() {
  const { isAuthenticated, checkAuth, accessToken } = useAuthStore()
  
  useEffect(() => {
    checkAuth()
  }, [checkAuth])

  useEffect(() => {
    if (isAuthenticated && accessToken) {
      connectWebSocket(accessToken)
    } else {
      disconnectWebSocket()
    }
    return () => disconnectWebSocket()
  }, [isAuthenticated, accessToken])

  if (!isAuthenticated) {
    return <AuthScreen />
  }

  return (
    <ChatLayout />
  )
}

export default App
