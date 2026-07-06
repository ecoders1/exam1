'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, BookOpen, FileText, Settings, User } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { useLanguageStore } from '@/store/languageStore'

const navItems = [
  { href: '/home', icon: Home, labelKey: 'home' as const },
  { href: '/departments', icon: BookOpen, labelKey: 'departments' as const },
  { href: '/exam', icon: FileText, labelKey: 'exam' as const },
  { href: '/settings', icon: Settings, labelKey: 'settings' as const },
  { href: '/profile', icon: User, labelKey: 'profile' as const },
]

export function BottomNav() {
  const pathname = usePathname()
  const { t } = useLanguageStore()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 pb-safe">
      <div className="glass border-t border-white/10 px-2 py-2">
        <div className="flex items-center justify-around max-w-lg mx-auto">
          {navItems.map(({ href, icon: Icon, labelKey }) => {
            const isActive = pathname === href || pathname.startsWith(href + '/')
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  'relative flex flex-col items-center gap-0.5 px-4 py-2 rounded-2xl transition-colors min-w-0',
                  isActive ? 'text-blue-400' : 'text-slate-500 hover:text-slate-300'
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute inset-0 bg-blue-500/15 rounded-2xl"
                    transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                  />
                )}
                <Icon className="w-5 h-5 relative z-10" />
                <span className="text-[10px] font-medium relative z-10 truncate">
                  {t(labelKey)}
                </span>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
