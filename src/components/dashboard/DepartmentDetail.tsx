'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { Lock, Unlock, BookOpen, Calendar, ChevronLeft, Play } from 'lucide-react'
import { useLanguageStore } from '@/store/languageStore'
import { PaymentDialog } from '@/components/payment/PaymentDialog'
import type { Department, ExamYear } from '@/types'
import { cn } from '@/lib/utils'

interface DepartmentDetailProps {
  department: Department
  examYears: ExamYear[]
  unlockStatus: string
  userId: string
  pricePerDept: number
  freeYears: number[]
  freeQuestionsCount: number
}

export function DepartmentDetail({
  department,
  examYears,
  unlockStatus,
  userId,
  pricePerDept,
  freeYears,
  freeQuestionsCount,
}: DepartmentDetailProps) {
  const [showPayment, setShowPayment] = useState(false)
  const [selectedYear, setSelectedYear] = useState<ExamYear | null>(null)
  const { language, t } = useLanguageStore()
  const router = useRouter()

  const isUnlocked = unlockStatus === 'unlocked'
  const isPending = unlockStatus === 'pending'

  const nameKey = `name_${language}` as keyof Department
  const descKey = `description_${language}` as keyof Department
  const name = department[nameKey] as string || department.name_en
  const desc = department[descKey] as string || department.description_en

  const handleYearClick = (year: ExamYear) => {
    const isFreeYear = freeYears.includes(year.year)

    if (isUnlocked || isFreeYear) {
      router.push(`/exam?dept=${department.id}&year=${year.id}`)
    } else {
      setSelectedYear(year)
      setShowPayment(true)
    }
  }

  return (
    <div className="px-4 py-6 max-w-2xl mx-auto">
      {/* Back button */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors"
      >
        <ChevronLeft className="w-5 h-5" />
        <span className="text-sm">{t('departments')}</span>
      </button>

      {/* Department header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-3xl p-6 mb-6"
      >
        <div className="flex items-start gap-4">
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center flex-shrink-0"
            style={{ background: department.color ? `${department.color}20` : undefined }}
          >
            {department.icon ? (
              <span className="text-3xl">{department.icon}</span>
            ) : (
              <BookOpen className="w-8 h-8 text-blue-400" />
            )}
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-bold text-white mb-1">{name}</h1>
            {desc && <p className="text-slate-400 text-sm">{desc}</p>}

            {/* Unlock status badge */}
            <div className="mt-3">
              {isUnlocked ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-green-500/20 border border-green-500/30 rounded-xl text-green-400 text-xs font-medium">
                  <Unlock className="w-3.5 h-3.5" />
                  {t('unlocked')}
                </span>
              ) : isPending ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-orange-500/20 border border-orange-500/30 rounded-xl text-orange-400 text-xs font-medium">
                  <Clock className="w-3.5 h-3.5" />
                  Payment Pending Verification
                </span>
              ) : (
                <button
                  onClick={() => setShowPayment(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 gradient-blue rounded-xl text-white text-xs font-medium hover:opacity-90 transition-opacity"
                >
                  <Unlock className="w-3.5 h-3.5" />
                  {t('unlock')} – {pricePerDept} ETB
                </button>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Exam years */}
      <div>
        <h2 className="text-white font-bold mb-4 flex items-center gap-2">
          <Calendar className="w-4 h-4 text-blue-400" />
          {t('selectYear')}
        </h2>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {examYears.map((year, i) => {
            const isFreeYear = freeYears.includes(year.year)
            const isAccessible = isUnlocked || isFreeYear

            return (
              <motion.button
                key={year.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.06 }}
                onClick={() => handleYearClick(year)}
                className={cn(
                  'glass-card rounded-2xl p-4 text-center transition-all relative overflow-hidden',
                  isAccessible
                    ? 'border border-blue-500/30 hover:border-blue-400/50 hover:scale-105 cursor-pointer'
                    : 'border border-white/10 opacity-70 cursor-pointer'
                )}
              >
                {isFreeYear && !isUnlocked && (
                  <div className="absolute top-2 right-2">
                    <span className="px-1.5 py-0.5 bg-green-500/20 rounded-lg text-green-400 text-[10px] font-medium">
                      {t('free')}
                    </span>
                  </div>
                )}

                <div className="mb-2">
                  {isAccessible ? (
                    <Play className="w-5 h-5 text-blue-400 mx-auto" />
                  ) : (
                    <Lock className="w-5 h-5 text-slate-600 mx-auto" />
                  )}
                </div>

                <div className={cn(
                  'font-bold text-lg',
                  isAccessible ? 'text-white' : 'text-slate-600'
                )}>
                  {year.year}
                </div>

                <div className="text-xs mt-1">
                  {isAccessible ? (
                    <span className="text-slate-400">{year.question_count} {t('questionsAvailable')}</span>
                  ) : (
                    <span className="text-slate-600">{t('locked')}</span>
                  )}
                </div>
              </motion.button>
            )
          })}
        </div>

        {/* Free questions note */}
        {!isUnlocked && (
          <p className="text-slate-500 text-xs text-center mt-4">
            First {freeQuestionsCount} questions of 2015 are free. Unlock full access for {pricePerDept} ETB.
          </p>
        )}
      </div>

      {/* Payment dialog */}
      {showPayment && (
        <PaymentDialog
          department={department}
          price={pricePerDept}
          userId={userId}
          onClose={() => setShowPayment(false)}
        />
      )}
    </div>
  )
}

// Local import fix
function Clock({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  )
}
