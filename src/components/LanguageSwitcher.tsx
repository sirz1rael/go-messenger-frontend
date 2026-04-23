// src/components/LanguageSwitcher.tsx
import { useTranslation } from 'react-i18next'
import { Globe } from 'lucide-react'

export const LanguageSwitcher = () => {
  const { i18n } = useTranslation()
  const currentLang = i18n.language

  const toggleLang = () => {
    const next = currentLang === 'ru' ? 'en' : 'ru'
    i18n.changeLanguage(next)
  }

  return (
    <button
      onClick={toggleLang}
      className="absolute min-w-16 top-4 right-4 p-2 rounded-lg bg-card text-muted-foreground hover:text-foreground hover:bg-accent transition-colors border border-border"
      aria-label="Switch language"
    >
      <div className='flex items-center gap-2'>
        <Globe size={21} />
        <span className="text-sm font-medium">{currentLang === 'ru' ? 'RU' : 'EN'}</span>
      </div>
    </button>
  )
}