'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Globe, Trash2, Info, Shield, FileText, LogOut, Database, ChevronRight } from 'lucide-react'
import { useLanguageStore } from '@/store/languageStore'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import { createClient } from '@/lib/supabase/client'
import { clearAllData, getStorageInfo } from '@/lib/db/indexeddb'
import { useRouter } from 'next/navigation'
import toast from 'react-hot-toast'

export default function SettingsPage() {
  const { t } = useLanguageStore()
  const router = useRouter()
  const supabase = createClient()
  const [storageInfo, setStorageInfo] = useState({ used: 0, quota: 0 })

  useEffect(() => {
    getStorageInfo().then(setStorageInfo)
  }, [])

  const handleClearCache = async () => {
    if (confirm(t('clearCacheConfirm'))) {
      await clearAllData()
      toast.success('Cache cleared successfully')
    }
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.replace('/landing')
  }

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i]
  }

  const sections = [
    {
      title: t('language'),
      items: [
        {
          icon: Globe,
          label: t('chooseLanguage'),
          action: null,
          right: <LanguageSwitcher />,
        },
      ],
    },
    {
      title: 'Data & Storage',
      items: [
        {
          icon: Database,
          label: t('storageUsed'),
          action: null,
          right: (
            <span className="text-slate-400 text-sm">
              {formatBytes(storageInfo.used)}
            </span>
          ),
        },
        {
          icon: Trash2,
          label: t('clearCache'),
          action: handleClearCache,
          right: <ChevronRight className="w-4 h-4 text-slate-600" />,
          danger: true,
        },
      ],
    },
    {
      title: 'About',
      items: [
        {
          icon: Info,
          label: t('about'),
          action: () => router.push('/about'),
          right: <ChevronRight className="w-4 h-4 text-slate-600" />,
        },
        {
          icon: Shield,
          label: t('privacy'),
          action: () => router.push('/privacy'),
          right: <ChevronRight className="w-4 h-4 text-slate-600" />,
        },
        {
          icon: FileText,
          label: t('terms'),
          action: () => router.push('/terms'),
          right: <ChevronRight className="w-4 h-4 text-slate-600" />,
        },
      ],
    },
    {
      title: 'Account',
      items: [
        {
          icon: LogOut,
          label: t('signOut'),
          action: handleLogout,
          right: null,
          danger: true,
        },
      ],
    },
  ]

  return (
    <div className="px-4 py-6 max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-white">{t('settings')}</h1>
        <p className="text-slate-400 text-sm mt-1">Manage your preferences</p>
      </div>

      {sections.map((section, si) => (
        <motion.div
          key={si}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: si * 0.08 }}
        >
          <h2 className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-3">
            {section.title}
          </h2>
          <div className="glass-card rounded-3xl overflow-hidden divide-y divide-white/5">
            {section.items.map((item, ii) => (
              <div
                key={ii}
                onClick={item.action || undefined}
                className={`flex items-center gap-4 p-4 transition-colors ${
                  item.action ? 'cursor-pointer hover:bg-white/5' : ''
                }`}
              >
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${
                  item.danger ? 'bg-red-500/15' : 'bg-blue-500/15'
                }`}>
                  <item.icon className={`w-4.5 h-4.5 ${item.danger ? 'text-red-400' : 'text-blue-400'}`} />
                </div>
                <span className={`flex-1 text-sm font-medium ${item.danger ? 'text-red-400' : 'text-white'}`}>
                  {item.label}
                </span>
                {item.right}
              </div>
            ))}
          </div>
        </motion.div>
      ))}

      {/* Version */}
      <p className="text-center text-slate-700 text-xs">
        {t('version')} 1.0.0 • Exit Exam Ethiopia
      </p>
    </div>
  )
}
