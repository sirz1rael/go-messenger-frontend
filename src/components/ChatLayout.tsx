import { ChatSidebar } from './ChatSidebar'
import { ChatWindow } from './ChatWindow'

export function ChatLayout() {
  return (
    <div className="flex h-screen bg-background text-foreground">
      {/* Боковая панель со списком чатов */}
      <ChatSidebar/>

      {/* Окно чата */}
      <div className="flex-1 flex flex-col">
        <ChatWindow/>
      </div>
    </div>
  )
}
