'use client'

'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { type Language } from '@/types'
import { translations } from '@/i18n/translations'

interface LanguageStore {
  language: Language
  setLanguage: (lang: Language) => void
  t: (key: keyof typeof translations.en) => string
}

export const useLanguageStore = create<LanguageStore>()(
  persist(
    (set, get) => ({
      language: 'en',
      setLanguage: (lang: Language) => set({ language: lang }),
      t: (key: keyof typeof translations.en) => {
        const { language } = get()
        const trans = translations[language] as typeof translations.en
        return trans[key] || translations.en[key] || key
      },
    }),
    {
      name: 'eee-language',
    }
  )
)
