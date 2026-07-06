'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { BookOpen, Trophy, Target, Clock, TrendingUp, ArrowRight, Download } from 'lucide-react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { useQuery } from '@tanstack/react-query'
import { useLanguageStore } from '@/store/languageStore'
import { ProgressChart } from './ProgressChart'
import { RecentExams } from './RecentExams'
import { AnnouncementBanner } from './AnnouncementBanner'
import { OfflineDownloadButton } from './OfflineDownloadButton'
import type { User } from '@/types'
import { cn } from '@/lib/utils'

interface HomeDashboardProps {
  user: User | null
}

export function HomeDashboard({ user }: HomeDashboardProps) {
  const { t } = useLanguageStore()
  const supabase = createClient()

  const { data: stats } = useQuery({
    queryKey: ['user-stats', user?.id],
    queryFn: async () => {
      if (!user?.id) return null

      const [attemptsResult, unlockedResult] = await Promise.all([
        supabase
          .from('exam_attempts')
          .select('*')
          .eq('user_id', user.id)
          .order('started_at', { ascending: false }),
        supabase
          .from('unlock_requests')
          .select('department_id')
          .eq('user_id', user.id)
          .eq('status', 'unlocked'),
      ])

      const attempts = attemptsResult.data || []
      const unlocked = unlockedResult.data || []

      const completed = attempts.filter(a => a.completed_at)
      const avgScore = completed.length > 0
        ? Math.round(completed.reduce((sum, a) => sum + a.percentage, 0) / completed.length)
        : 0
      const avgAccuracy = completed.length > 0
        ? Math.round(completed.reduce((sum, a) => {
            const total = a.correct_answers + a.wrong_answers
            return sum + (total > 0 ? (a.correct_answers / total) * 100 : 0)
          }, 0) / completed.length)
        : 0

      return {
        completedExams: completed.length,
        unlockedDepts: unlocked.length,
        avgScore,
        avgAccuracy,
        recentAttempts: attempts.slice(0, 5),
        chartData: completed.slice(0, 7).reverse().map(a => ({
          date: new Date(a.started_at).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
          score: a.percentage,
        })),
      }
    },
    enabled: !!user?.id,
  })

  const statCards = [
    {
      icon: BookOpen,
      label: t('unlockedDepts'),
      value: stats?.unlockedDepts ?? 0,
      gradient: 'from-blue-600/20 to-blue-400/10',
      iconColor: 'text-blue-400',
      border: 'border-blue-500/20',
    },
    {
      icon: Trophy,
      label: t('completedExams'),
      value: stats?.completedExams ?? 0,
      gradient: 'from-purple-600/20 to-purple-400/10',
      iconColor: 'text-purple-400',
      border: 'border-purple-500/20',
    },
    {
      icon: Target,
      label: t('accuracy'),
      value: `${stats?.avgAccuracy ?? 0}%`,
      gradient: 'from-green-600/20 to-green-400/10',
      iconColor: 'text-green-400',
      border: 'border-green-500/20',
    },
    {
      icon: TrendingUp,
      label: t('avgScore'),
      value: `${stats?.avgScore ?? 0}%`,
      gradient: 'from-orange-600/20 to-orange-400/10',
      iconColor: 'text-orange-400',
      border: 'border-orange-500/20',
    },
  ]

  return (
    <div className="px-4 py-6 max-w-2xl mx-auto space-y-6">
      {/* Welcome */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-start justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-white">
            {t('welcomeUser')}, {user?.full_name?.split(' ')[0]} 👋
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Ready to ace your exit exam today?
          </p>
        </div>
        <OfflineDownloadButton userId={user?.id} />
      </motion.div>

      {/* Announcement banner */}
      <AnnouncementBanner />

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3">
        {statCards.map((card, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.08 }}
            className={cn(
              'glass-card rounded-3xl p-4 bg-gradient-to-br border',
              card.gradient,
              card.border
            )}
          >
            <card.icon className={cn('w-6 h-6 mb-3', card.iconColor)} />
            <div className="text-2xl font-bold text-white mb-0.5">{card.value}</div>
            <div className="text-slate-400 text-xs">{card.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Progress chart */}
      {stats && stats.chartData.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-card rounded-3xl p-5"
        >
          <h2 className="text-white font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-400" />
            {t('overallProgress')}
          </h2>
          <ProgressChart data={stats.chartData} />
        </motion.div>
      )}

      {/* Continue Learning */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-white font-bold">{t('continueLearning')}</h2>
          <Link href="/departments" className="text-blue-400 text-sm flex items-center gap-1 hover:text-blue-300">
            {t('viewAll')} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Quick action card */}
        <Link href="/departments" className="block">
          <div className="glass-card rounded-3xl p-5 bg-gradient-to-br from-blue-600/20 to-purple-600/10 border border-blue-500/20 hover:border-blue-400/40 transition-all hover:scale-[1.01]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white font-semibold mb-1">Browse Departments</h3>
                <p className="text-slate-400 text-sm">Select department and start practicing</p>
              </div>
              <div className="w-12 h-12 rounded-2xl gradient-blue flex items-center justify-center flex-shrink-0">
                <BookOpen className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </Link>

        {/* Quick exam */}
        <Link href="/exam" className="block mt-3">
          <div className="glass-card rounded-3xl p-5 bg-gradient-to-br from-purple-600/20 to-pink-600/10 border border-purple-500/20 hover:border-purple-400/40 transition-all hover:scale-[1.01]">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-white font-semibold mb-1">{t('sampleExam')}</h3>
                <p className="text-slate-400 text-sm">Practice with free sample questions</p>
              </div>
              <div className="w-12 h-12 rounded-2xl gradient-purple flex items-center justify-center flex-shrink-0">
                <Trophy className="w-6 h-6 text-white" />
              </div>
            </div>
          </div>
        </Link>
      </motion.div>

      {/* Recent exams */}
      {stats && stats.recentAttempts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <h2 className="text-white font-bold mb-4">{t('recentProgress')}</h2>
          <RecentExams attempts={stats.recentAttempts} />
        </motion.div>
      )}
    </div>
  )
}
