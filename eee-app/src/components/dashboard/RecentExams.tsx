'use client'

import { CheckCircle, XCircle, Clock } from 'lucide-react'
import { cn, formatTime } from '@/lib/utils'

interface Attempt {
  id: string
  is_sample: boolean
  started_at: string
  percentage: number
  correct_answers: number
  total_questions: number
  time_used: number
  passed: boolean
}

interface RecentExamsProps {
  attempts: Attempt[]
}

export function RecentExams({ attempts }: RecentExamsProps) {
  return (
    <div className="space-y-3">
      {attempts.map((attempt) => (
        <div
          key={attempt.id}
          className="glass-card rounded-2xl p-4 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className={cn(
              'w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0',
              attempt.passed ? 'bg-green-500/20' : 'bg-red-500/20'
            )}>
              {attempt.passed
                ? <CheckCircle className="w-5 h-5 text-green-400" />
                : <XCircle className="w-5 h-5 text-red-400" />
              }
            </div>
            <div>
              <div className="text-white font-medium text-sm">
                {attempt.is_sample ? 'Sample Exam' : 'Department Exam'}
              </div>
              <div className="text-slate-500 text-xs flex items-center gap-2 mt-0.5">
                <Clock className="w-3 h-3" />
                {formatTime(attempt.time_used)}
                <span>•</span>
                {attempt.correct_answers}/{attempt.total_questions} correct
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className={cn(
              'font-bold text-lg',
              attempt.passed ? 'text-green-400' : 'text-red-400'
            )}>
              {Math.round(attempt.percentage)}%
            </div>
            <div className={cn(
              'text-xs',
              attempt.passed ? 'text-green-500' : 'text-red-500'
            )}>
              {attempt.passed ? 'PASSED' : 'FAILED'}
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}
