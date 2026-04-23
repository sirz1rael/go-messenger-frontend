// src/App.tsx
import { useEffect } from 'react'
import { useAuthStore } from '@/store/authStore'
import { AuthScreen } from '@/components/auth/AuthScreen'
import { ChatSidebar } from '@/components/ChatSidebar'
import { ChatWindow } from '@/components/ChatWindow'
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
    <div className="flex h-screen bg-zinc-950 text-white overflow-hidden">
      <ChatSidebar />
      <ChatWindow />
    </div>
  )
}

export default App