// src/App.tsx
import { useEffect } from 'react'
import { useAuthStore } from '@/store/authStore'
import { useTheme } from '@/hooks/useTheme'
import { AuthScreen } from '@/components/auth/AuthScreen'
import { ChatLayout } from '@/components/ChatLayout'
import { connectWebSocket, disconnectWebSocket } from '@/services/websocket'

function App() {
  const { isAuthenticated, checkAuth, accessToken } = useAuthStore()
  const { theme } = useTheme()
  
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
    <div className={`flex h-screen bg-background text-foreground overflow-hidden ${theme}`}>
      <ChatLayout />
    </div>
  )
}

export default App
