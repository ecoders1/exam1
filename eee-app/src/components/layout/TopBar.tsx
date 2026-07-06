'use client'

import { Globe, Bell, WifiOff } from 'lucide-react'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import { useOnlineStatus } from '@/hooks/useOnlineStatus'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'

export function TopBar() {
  const isOnline = useOnlineStatus()

  return (
    <header className="fixed top-0 left-0 right-0 z-40 glass border-b border-white/10">
      <div className="flex items-center justify-between px-4 py-3 max-w-2xl mx-auto">
        <Link href="/home" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl gradient-blue flex items-center justify-center">
            <Globe className="w-4 h-4 text-white" />
          </div>
          <span className="text-white font-bold text-sm hidden sm:block">EEE</span>
        </Link>

        <div className="flex items-center gap-2">
          {/* Offline indicator */}
          <AnimatePresence>
            {!isOnline && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-500/20 border border-orange-500/30 rounded-xl"
              >
                <WifiOff className="w-3.5 h-3.5 text-orange-400" />
                <span className="text-orange-400 text-xs font-medium">Offline</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Notifications */}
          <button className="relative p-2 rounded-xl hover:bg-white/10 transition-colors text-slate-400 hover:text-white">
            <Bell className="w-5 h-5" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-blue-400 rounded-full" />
          </button>

          <LanguageSwitcher />
        </div>
      </div>
    </header>
  )
}
