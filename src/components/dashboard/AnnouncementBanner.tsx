'use client'

import { useQuery } from '@tanstack/react-query'
import { createClient } from '@/lib/supabase/client'
import { useLanguageStore } from '@/store/languageStore'
import { motion, AnimatePresence } from 'framer-motion'
import { Bell, X } from 'lucide-react'
import { useState } from 'react'
import type { Language } from '@/types'

export function AnnouncementBanner() {
  const [dismissed, setDismissed] = useState(false)
  const { language, t } = useLanguageStore()
  const supabase = createClient()

  const { data: announcement } = useQuery({
    queryKey: ['latest-announcement'],
    queryFn: async () => {
      const { data } = await supabase
        .from('announcements')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()
      return data
    },
  })

  if (!announcement || dismissed) return null

  const titleKey = `title_${language}` as `title_${Language}`
  const contentKey = `content_${language}` as `content_${Language}`
  const title = announcement[titleKey] || announcement.title_en
  const content = announcement[contentKey] || announcement.content_en

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: 'auto' }}
        exit={{ opacity: 0, height: 0 }}
        className="glass-card rounded-2xl p-4 bg-gradient-to-r from-blue-600/20 to-purple-600/10 border border-blue-500/20"
      >
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-blue-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
            <Bell className="w-4 h-4 text-blue-400" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-white font-semibold text-sm">{title}</h3>
            <p className="text-slate-400 text-xs mt-1 leading-relaxed">{content}</p>
          </div>
          <button
            onClick={() => setDismissed(true)}
            className="text-slate-500 hover:text-slate-300 flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  )
}
