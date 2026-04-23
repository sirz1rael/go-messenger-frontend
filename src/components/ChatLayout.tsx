import { useTheme } from '@/hooks/useTheme'
import { ChatSidebar } from './ChatSidebar'
import { ChatWindow } from './ChatWindow'

export function ChatLayout() {

  const { theme } = useTheme()
  return (
    <div className={`flex h-screen bg-background text-foreground overflow-hidden ${theme}`}>
      <ChatSidebar />
      <ChatWindow />
    </div>
  )
}
