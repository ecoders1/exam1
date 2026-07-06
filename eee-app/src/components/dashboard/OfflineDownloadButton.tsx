'use client'

import { useState } from 'react'
import { Download, CheckCircle, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import {
  saveDepartments,
  saveExamYears,
  saveQuestions,
  saveAnnouncements,
  saveSetting,
} from '@/lib/db/indexeddb'
import { useLanguageStore } from '@/store/languageStore'
import toast from 'react-hot-toast'

interface OfflineDownloadButtonProps {
  userId?: string
}

export function OfflineDownloadButton({ userId }: OfflineDownloadButtonProps) {
  const [downloading, setDownloading] = useState(false)
  const [downloaded, setDownloaded] = useState(false)
  const { t } = useLanguageStore()
  const supabase = createClient()

  const downloadAll = async () => {
    if (!userId || downloading) return
    setDownloading(true)

    try {
      toast.loading(t('downloading'), { id: 'download' })

      // Download departments
      const { data: departments } = await supabase
        .from('departments')
        .select('*')
        .eq('is_active', true)

      if (departments) await saveDepartments(departments)

      // Download exam years
      const { data: years } = await supabase
        .from('exam_years')
        .select('*')

      if (years) await saveExamYears(years)

      // Download questions (unlocked + sample)
      const { data: unlocked } = await supabase
        .from('unlock_requests')
        .select('department_id')
        .eq('user_id', userId)
        .eq('status', 'unlocked')

      const unlockedDeptIds = unlocked?.map(u => u.department_id) || []

      // Download sample questions
      const { data: sampleQuestions } = await supabase
        .from('questions')
        .select('*')
        .eq('is_sample', true)

      if (sampleQuestions) await saveQuestions(sampleQuestions)

      // Download unlocked department questions
      if (unlockedDeptIds.length > 0) {
        const { data: deptQuestions } = await supabase
          .from('questions')
          .select('*')
          .in('department_id', unlockedDeptIds)

        if (deptQuestions) await saveQuestions(deptQuestions)
      }

      // Download announcements
      const { data: announcements } = await supabase
        .from('announcements')
        .select('*')
        .eq('is_active', true)

      if (announcements) await saveAnnouncements(announcements)

      // Download settings
      const { data: settings } = await supabase
        .from('app_settings')
        .select('*')

      if (settings) {
        for (const setting of settings) {
          await saveSetting(setting.key, setting.value)
        }
      }

      // Record download
      await supabase.from('downloads').insert({
        user_id: userId,
        department_id: unlockedDeptIds[0] || null,
        data_size: 0,
      })

      toast.success(t('downloadComplete'), { id: 'download' })
      setDownloaded(true)
    } catch {
      toast.error(t('error'), { id: 'download' })
    } finally {
      setDownloading(false)
    }
  }

  return (
    <button
      onClick={downloadAll}
      disabled={downloading || downloaded}
      className="flex items-center gap-1.5 px-3 py-2 rounded-xl glass border border-white/10 text-xs text-slate-300 hover:text-white hover:bg-white/10 transition-colors disabled:opacity-50"
    >
      {downloading ? (
        <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
      ) : downloaded ? (
        <CheckCircle className="w-4 h-4 text-green-400" />
      ) : (
        <Download className="w-4 h-4" />
      )}
      <span className="hidden sm:block">
        {downloading ? t('downloading') : downloaded ? t('downloadComplete') : t('downloadAll')}
      </span>
    </button>
  )
}
