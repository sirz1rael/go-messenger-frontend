// src/components/ImageUploadModal.tsx
import { SetStateAction, useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

interface ImageUploadModalProps {
  open: boolean
  onClose: () => void
  file: File
  onSend: (caption: string) => void
}

export function ImageUploadModal({ open, onClose, file, onSend }: ImageUploadModalProps) {
  const [caption, setCaption] = useState('')

  const handleSend = () => {
    onSend(caption.trim())
    setCaption('')
    onClose()
  }

  const previewUrl = URL.createObjectURL(file)

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="bg-background border-border text-foreground max-w-lg">
        <DialogHeader>
          <DialogTitle>Отправка изображения</DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="rounded-xl overflow-hidden border border-border">
            <img src={previewUrl} alt="preview" className="max-h-96 w-full object-contain bg-black" />
          </div>

          <Textarea
            value={caption}
            onChange={(e: { target: { value: SetStateAction<string> } }) => setCaption(e.target.value)}
            placeholder="Добавьте подпись к изображению (необязательно)"
            className="bg-card border-border min-h-[80px] resize-y text-foreground placeholder:text-muted-foreground"
          />

          <div className="flex gap-3 pt-4">
            <Button variant="outline" onClick={onClose} className="flex-1 border-border">
              Отмена
            </Button>
            <Button onClick={handleSend} className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground">
              Отправить
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}