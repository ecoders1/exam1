'use client'

import { motion } from 'framer-motion'
import { User, Mail, Calendar, Trophy, Target, BookOpen } from 'lucide-react'
import { useLanguageStore } from '@/store/languageStore'
import { calculatePercentage, formatDate } from '@/lib/utils'
import type { User as UserType } from '@/types'

interface ProfilePageProps {
  user: UserType | null
  attempts: any[]
}

export function ProfilePage({ user, attempts }: ProfilePageProps) {
  const { t } = useLanguageStore()

  if (!user) return null

  const completed = attempts.filter(a => a.completed_at)
  const avgScore = completed.length > 0
    ? Math.round(completed.reduce((sum, a) => sum + a.percentage, 0) / completed.length)
    : 0
  const passedCount = completed.filter(a => a.passed).length

  return (
    <div className="px-4 py-6 max-w-2xl mx-auto space-y-6">
      {/* Profile card */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card rounded-3xl p-6"
      >
        <div className="flex items-center gap-4">
          {/* Avatar */}
          <div className="w-16 h-16 rounded-2xl gradient-blue flex items-center justify-center flex-shrink-0">
            {user.avatar_url ? (
              <img src={user.avatar_url} alt={user.full_name} className="w-full h-full rounded-2xl object-cover" />
            ) : (
              <span className="text-white font-bold text-2xl">
                {user.full_name?.charAt(0).toUpperCase()}
              </span>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <h1 className="text-xl font-bold text-white truncate">{user.full_name}</h1>
            <div className="flex items-center gap-1.5 mt-1">
              <Mail className="w-3.5 h-3.5 text-slate-500" />
              <p className="text-slate-400 text-sm truncate">{user.email}</p>
            </div>
            <div className="flex items-center gap-1.5 mt-1">
              <Calendar className="w-3.5 h-3.5 text-slate-500" />
              <p className="text-slate-500 text-xs">Joined {formatDate(user.created_at)}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        {[
          { icon: BookOpen, label: 'Exams Taken', value: completed.length, color: 'text-blue-400' },
          { icon: Trophy, label: 'Passed', value: passedCount, color: 'text-green-400' },
          { icon: Target, label: 'Avg Score', value: `${avgScore}%`, color: 'text-purple-400' },
        ].map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.08 }}
            className="glass-card rounded-2xl p-4 text-center"
          >
            <stat.icon className={`w-5 h-5 mx-auto mb-2 ${stat.color}`} />
            <div className="text-white font-bold text-xl">{stat.value}</div>
            <div className="text-slate-500 text-xs">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Recent exams */}
      {attempts.length > 0 && (
        <div>
          <h2 className="text-white font-bold mb-3">Exam History</h2>
          <div className="space-y-2">
            {attempts.slice(0, 8).map((attempt, i) => (
              <motion.div
                key={attempt.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="glass-card rounded-2xl p-4 flex items-center justify-between"
              >
                <div>
                  <div className="text-white text-sm font-medium">
                    {attempt.is_sample ? 'Sample Exam' : 'Department Exam'}
                  </div>
                  <div className="text-slate-500 text-xs mt-0.5">
                    {attempt.correct_answers}/{attempt.total_questions} correct
                  </div>
                </div>
                <div className="text-right">
                  <div className={`font-bold ${attempt.passed ? 'text-green-400' : 'text-red-400'}`}>
                    {Math.round(attempt.percentage)}%
                  </div>
                  <div className={`text-xs ${attempt.passed ? 'text-green-500' : 'text-red-500'}`}>
                    {attempt.passed ? 'PASSED' : 'FAILED'}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
