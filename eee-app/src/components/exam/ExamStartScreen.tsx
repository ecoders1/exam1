'use client'

import { motion } from 'framer-motion'
import { Trophy, Clock, BookOpen, Shield, AlertTriangle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useLanguageStore } from '@/store/languageStore'
import { useRouter } from 'next/navigation'

interface ExamStartScreenProps {
  questionCount: number
  isSample: boolean
  onStart: () => void
}

export function ExamStartScreen({ questionCount, isSample, onStart }: ExamStartScreenProps) {
  const { t } = useLanguageStore()
  const router = useRouter()

  const rules = [
    { icon: Clock, text: 'No time limit — take as long as you need' },
    { icon: Shield, text: 'Copy, paste, and screenshots are disabled' },
    { icon: AlertTriangle, text: 'Tab switching will trigger a warning' },
    { icon: BookOpen, text: 'You can bookmark questions and review later' },
  ]

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full glass-card rounded-3xl p-8"
      >
        {/* Icon */}
        <div className="w-20 h-20 rounded-3xl gradient-blue flex items-center justify-center mx-auto mb-6 glow">
          <Trophy className="w-10 h-10 text-white" />
        </div>

        {/* Title */}
        <h1 className="text-2xl font-bold text-white text-center mb-2">
          {isSample ? t('sampleExam') : 'Department Exam'}
        </h1>
        <p className="text-slate-400 text-center text-sm mb-8">
          Test your knowledge with {questionCount} questions
        </p>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 mb-8">
          <div className="glass rounded-2xl p-4 text-center border border-blue-500/20">
            <BookOpen className="w-5 h-5 text-blue-400 mx-auto mb-2" />
            <div className="text-white font-bold text-xl">{questionCount}</div>
            <div className="text-slate-500 text-xs mt-0.5">Questions</div>
          </div>
          <div className="glass rounded-2xl p-4 text-center border border-purple-500/20">
            <Clock className="w-5 h-5 text-purple-400 mx-auto mb-2" />
            <div className="text-white font-bold text-xl">∞</div>
            <div className="text-slate-500 text-xs mt-0.5">Time Limit</div>
          </div>
        </div>

        {/* Rules */}
        <div className="space-y-2.5 mb-8">
          {rules.map((rule, i) => (
            <div key={i} className="flex items-start gap-3">
              <div className="w-7 h-7 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0 mt-0.5">
                <rule.icon className="w-3.5 h-3.5 text-blue-400" />
              </div>
              <p className="text-slate-400 text-sm leading-relaxed">{rule.text}</p>
            </div>
          ))}
        </div>

        {/* Buttons */}
        <div className="space-y-3">
          <Button onClick={onStart} fullWidth size="lg">
            Start Exam
          </Button>
          <Button onClick={() => router.back()} variant="ghost" fullWidth size="md">
            Go Back
          </Button>
        </div>
      </motion.div>
    </div>
  )
}
