// src/components/MessageBubble.tsx
import { useState } from 'react'
import { Message } from '@/types'
import { FileText, Image as ImageIcon } from 'lucide-react'

interface MessageBubbleProps {
  message: Message
  onContextMenu?: (e: React.MouseEvent, message: Message) => void
}

export function MessageBubble({ message, onContextMenu }: MessageBubbleProps) {
  const [imageError, setImageError] = useState(false)

  const isYouTubeLink = (text: string) => /youtube\.com|youtu\.be/.test(text)
  const getYouTubeId = (url: string) => {
    const regExp = /^.*(youtu\.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/
    const match = url.match(regExp)
    return match && match[2].length === 11 ? match[2] : null
  }

  const isImage = message.file?.type.startsWith('image/') && !imageError
  const hasFile = !!message.file
  const hasLinkPreview = !!message.linkPreview
  const isYouTube = message.text && isYouTubeLink(message.text)

  return (
    <div className="max-w-[70%] relative group" onContextMenu={(e) => onContextMenu?.(e, message)}>
      <div className={`px-4 py-3 rounded-3xl overflow-hidden ${
        message.isMine 
          ? 'bg-primary text-primary-foreground rounded-tr-none' 
          : 'bg-card text-foreground rounded-tl-none border border-border'
      }`}>
        
        {isYouTube ? (
          <div className="space-y-2">
            <div className="aspect-video rounded-lg overflow-hidden bg-black">
              <iframe
                width="100%" height="100%"
                src={`https://www.youtube.com/embed/${getYouTubeId(message.text!)}`}
                title="YouTube video" frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            {message.text && <p className="text-xs opacity-80 break-all px-1">{message.text}</p>}
          </div>
        ) : hasLinkPreview && message.linkPreview ? (
          <div className="space-y-2 cursor-pointer" onClick={() => window.open(message.linkPreview!.url, '_blank')}>
            {message.linkPreview.image && (
              <div className="rounded-lg overflow-hidden border border-border/50">
                <img src={message.linkPreview.image} alt={message.linkPreview.title} className="w-full h-auto max-h-80 object-cover" />
              </div>
            )}
            <div>
              {message.linkPreview.title && <p className="font-semibold text-sm">{message.linkPreview.title}</p>}
              {message.linkPreview.description && <p className="text-xs opacity-80 line-clamp-3">{message.linkPreview.description}</p>}
              <p className="text-xs opacity-70 mt-2">{message.linkPreview.url}</p>
            </div>
          </div>
        ) : isImage && message.file?.previewUrl ? (
          <div className="space-y-2">
            <div className="rounded-lg overflow-hidden border border-border/50 cursor-pointer">
              <img src={message.file.previewUrl} alt={message.file.name} className="max-h-96 w-auto rounded-lg object-contain" onError={() => setImageError(true)} />
            </div>
            {message.text && <p className="text-sm px-1 mt-2">{message.text}</p>}
          </div>
        ) : hasFile ? (
          <div className="flex items-center gap-3 py-2">
            <div className="text-4xl opacity-80">
              {message.file!.type.startsWith('image/') ? <ImageIcon size={32} /> : <FileText size={32} />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-medium truncate">{message.file!.name}</p>
              <p className="text-xs opacity-70">
                {message.file!.name.split('.').pop()?.toUpperCase()} • {(message.file!.size! / 1024).toFixed(1)} KB
              </p>
            </div>
          </div>
        ) : (
          <p className="break-words">{message.text}</p>
        )}

        <p className="text-xs mt-2 text-right opacity-75">{message.time}</p>
      </div>
    </div>
  )
}