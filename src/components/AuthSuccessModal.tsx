// src/components/AuthSuccessModal.tsx
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { LogIn, CheckCircle } from 'lucide-react'

interface AuthSuccessModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onLogin: () => void
}

export function AuthSuccessModal({ open, onOpenChange, onLogin }: AuthSuccessModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="bg-zinc-900 border-zinc-700 text-white sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-lg">
            <CheckCircle className="text-emerald-500" size={24} />
            Регистрация успешна!
          </DialogTitle>
        </DialogHeader>
        
        <div className="py-4 text-center space-y-4">
          <p className="text-zinc-400">
            Ваш аккаунт создан. Теперь войдите, чтобы начать общение.
          </p>
          
          <Button 
            onClick={onLogin}
            className="w-full bg-blue-600 hover:bg-blue-700 transition-colors"
          >
            <LogIn className="mr-2" size={18} />
            Войти в аккаунт
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  )
}