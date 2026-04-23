// src/components/LinkPreview.tsx
import { Link } from 'lucide-react'

interface LinkPreviewProps {
  url: string
  title?: string
  description?: string
  image?: string
}

export function LinkPreview({ url, title, description, image }: LinkPreviewProps) {
  return (
    <div className="mt-2 border border-border rounded-2xl overflow-hidden bg-card">
      {image && (
        <div className="relative h-48 bg-muted">
          <img src={image} alt={title || "preview"} className="w-full h-full object-cover" />
        </div>
      )}
      <div className="p-3">
        <div className="flex items-center gap-2 text-xs text-primary mb-1">
          <Link size={14} />
          <span className="truncate">{url}</span>
        </div>
        {title && <p className="font-medium text-foreground line-clamp-2 mb-1">{title}</p>}
        {description && <p className="text-sm text-muted-foreground line-clamp-3">{description}</p>}
      </div>
    </div>
  )
}