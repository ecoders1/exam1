'use client'

import { formatTime } from '@/lib/utils'
import { Clock, CheckSquare, AlertCircle } from 'lucide-react'
import { useLanguageStore } from '@/store/languageStore'

interface ExamHeaderProps {
  currentIndex: number
  total: number
  timeElapsed: number
  answeredCount: number
  onSubmit: () => void
  submitting: boolean
}

export function ExamHeader({
  currentIndex,
  total,
  timeElapsed,
  answeredCount,
  onSubmit,
  submitting,
}: ExamHeaderProps) {
  const { t } = useLanguageStore()
  const progress = ((currentIndex + 1) / total) * 100

  return (
    <div className="glass border-b border-white/10 p-4">
      <div className="max-w-lg mx-auto">
        {/* Top row */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-4">
            <span className="text-white font-medium text-sm">
              {t('question')} {currentIndex + 1} {t('of')} {total}
            </span>
            <div className="flex items-center gap-1.5 text-slate-400 text-xs">
              <CheckSquare className="w-3.5 h-3.5" />
              {answeredCount}/{total}
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1.5 text-slate-300 text-sm">
              <Clock className="w-4 h-4 text-blue-400" />
              {formatTime(timeElapsed)}
            </div>

            <button
              onClick={onSubmit}
              disabled={submitting}
              className="px-4 py-2 gradient-blue rounded-xl text-white text-xs font-semibold hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {submitting ? '...' : t('submit')}
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full gradient-blue rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  )
}
