// src/components/MessageContextMenu.tsx
import { useEffect, useRef } from 'react'
import { Message } from '@/types'
import { Reply, Forward, Edit2, Trash2, Copy } from 'lucide-react'

interface MessageContextMenuProps {
  message: Message
  position: { x: number; y: number }
  onClose: () => void
  onReply: (message: Message) => void
  onForward: (message: Message) => void
  onEdit?: (message: Message) => void
  onDelete?: (message: Message) => void
  onCopy: (message: Message) => void
}

export function MessageContextMenu({
  message, position, onClose, onReply, onForward, onEdit, onDelete, onCopy,
}: MessageContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose()
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [onClose])

  const adjustedX = Math.min(position.x, window.innerWidth - 260)
  const adjustedY = position.y + 8

  return (
    <div
      ref={menuRef}
      className="fixed bg-popover border border-border rounded-2xl shadow-xl py-1 w-56 z-50 overflow-hidden
                 animate-in slide-in-from-bottom-2 fade-in duration-200"
      style={{ left: `${adjustedX}px`, top: `${adjustedY}px` }}
    >
      <button
        onClick={() => { onReply(message); onClose() }}
        className="w-full px-5 py-3 flex items-center gap-3 hover:bg-accent text-left transition-colors text-foreground"
      >
        <Reply size={18} className="text-muted-foreground" />
        <span>Ответить</span>
      </button>

      <button
        onClick={() => { onForward(message); onClose() }}
        className="w-full px-5 py-3 flex items-center gap-3 hover:bg-accent text-left transition-colors text-foreground"
      >
        <Forward size={18} className="text-muted-foreground" />
        <span>Переслать</span>
      </button>

      <button
        onClick={() => { onCopy(message); onClose() }}
        className="w-full px-5 py-3 flex items-center gap-3 hover:bg-accent text-left transition-colors text-foreground"
      >
        <Copy size={18} className="text-muted-foreground" />
        <span>Копировать текст</span>
      </button>

      {message.isMine && onEdit && onDelete && (
        <>
          <div className="h-px bg-border my-1 mx-2" />
          <button
            onClick={() => { onEdit(message); onClose() }}
            className="w-full px-5 py-3 flex items-center gap-3 hover:bg-accent text-left transition-colors text-foreground"
          >
            <Edit2 size={18} className="text-muted-foreground" />
            <span>Редактировать</span>
          </button>
          <button
            onClick={() => { onDelete(message); onClose() }}
            className="w-full px-5 py-3 flex items-center gap-3 hover:bg-destructive/10 text-destructive text-left transition-colors"
          >
            <Trash2 size={18} />
            <span>Удалить</span>
          </button>
        </>
      )}
    </div>
  )
}