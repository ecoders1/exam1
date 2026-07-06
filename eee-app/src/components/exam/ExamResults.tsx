'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle, XCircle, SkipForward, Clock, RefreshCw, ArrowLeft, Info } from 'lucide-react'
import { cn, formatTime } from '@/lib/utils'
import type { Question, UserAnswer } from '@/types'
import { useLanguageStore } from '@/store/languageStore'
import { Button } from '@/components/ui/Button'

interface ExamResultsProps {
  questions: Question[]
  answers: Map<string, UserAnswer>
  correct: number
  wrong: number
  skipped: number
  percentage: number
  timeUsed: number
  passed: boolean
  passPercentage: number
  onRetry: () => void
  onExit: () => void
}

export function ExamResults({
  questions,
  answers,
  correct,
  wrong,
  skipped,
  percentage,
  timeUsed,
  passed,
  passPercentage,
  onRetry,
  onExit,
}: ExamResultsProps) {
  const [showReview, setShowReview] = useState(false)
  const { t } = useLanguageStore()

  if (showReview) {
    return (
      <ReviewScreen
        questions={questions}
        answers={answers}
        onBack={() => setShowReview(false)}
      />
    )
  }

  const stats = [
    { label: t('correct'), value: correct, color: 'text-green-400', bg: 'bg-green-500/15 border-green-500/25' },
    { label: t('wrong'), value: wrong, color: 'text-red-400', bg: 'bg-red-500/15 border-red-500/25' },
    { label: t('skipped'), value: skipped, color: 'text-slate-400', bg: 'bg-white/5 border-white/15' },
    { label: t('timeUsed'), value: formatTime(timeUsed), color: 'text-blue-400', bg: 'bg-blue-500/15 border-blue-500/25', isTime: true },
  ]

  return (
    <div className="min-h-screen gradient-bg flex items-center justify-center px-4 py-8">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-md w-full space-y-6"
      >
        {/* Pass/Fail header */}
        <div className={cn(
          'glass-card rounded-3xl p-8 text-center',
          passed
            ? 'border border-green-500/30 bg-gradient-to-br from-green-600/10 to-green-400/5'
            : 'border border-red-500/30 bg-gradient-to-br from-red-600/10 to-red-400/5'
        )}>
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
            className={cn(
              'w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-4',
              passed ? 'bg-green-500/20' : 'bg-red-500/20'
            )}
          >
            {passed
              ? <CheckCircle className="w-10 h-10 text-green-400" />
              : <XCircle className="w-10 h-10 text-red-400" />
            }
          </motion.div>

          <h1 className={cn(
            'text-3xl font-black mb-2',
            passed ? 'text-green-400' : 'text-red-400'
          )}>
            {passed ? t('passed') : t('failed')}
          </h1>

          <div className="text-6xl font-black text-white mb-1">
            {Math.round(percentage)}%
          </div>

          <p className="text-slate-400 text-sm">
            {t('score')}: {correct}/{questions.length} • Pass: {passPercentage}%
          </p>
        </div>

        {/* Stats grid */}
        <div className="grid grid-cols-2 gap-3">
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.08 }}
              className={cn('glass-card rounded-2xl p-4 text-center border', stat.bg)}
            >
              <div className={cn('text-2xl font-bold mb-0.5', stat.color)}>
                {stat.value}
              </div>
              <div className="text-slate-500 text-xs">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="space-y-3"
        >
          <Button
            onClick={() => setShowReview(true)}
            variant="secondary"
            fullWidth
            size="lg"
          >
            <Info className="w-4 h-4" />
            {t('reviewAnswers')}
          </Button>

          <Button onClick={onRetry} fullWidth size="lg">
            <RefreshCw className="w-4 h-4" />
            {t('tryAgain')}
          </Button>

          <Button onClick={onExit} variant="ghost" fullWidth size="md">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
        </motion.div>
      </motion.div>
    </div>
  )
}

function ReviewScreen({
  questions,
  answers,
  onBack,
}: {
  questions: Question[]
  answers: Map<string, UserAnswer>
  onBack: () => void
}) {
  const { t } = useLanguageStore()

  return (
    <div className="min-h-screen gradient-bg">
      <div className="sticky top-0 z-10 glass border-b border-white/10 p-4">
        <div className="max-w-2xl mx-auto flex items-center gap-4">
          <button
            onClick={onBack}
            className="p-2 rounded-xl hover:bg-white/10 transition-colors text-slate-400 hover:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-white font-bold">{t('reviewAnswers')}</h1>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        {questions.map((question, i) => {
          const answer = answers.get(question.id)
          const isCorrect = answer?.is_correct || false
          const isSkipped = !answer?.selected_answer

          return (
            <div key={question.id} className="glass-card rounded-3xl p-5">
              {/* Question header */}
              <div className="flex items-start gap-3 mb-4">
                <div className={cn(
                  'w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-sm font-bold',
                  isSkipped ? 'bg-white/10 text-slate-500' :
                  isCorrect ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                )}>
                  {i + 1}
                </div>
                <p className="text-white text-sm leading-relaxed flex-1">{question.question_text}</p>
              </div>

              {/* Answer status */}
              <div className="space-y-2 mb-3">
                {(['A', 'B', 'C', 'D'] as const).map(opt => {
                  const optText = {
                    A: question.option_a,
                    B: question.option_b,
                    C: question.option_c,
                    D: question.option_d,
                  }[opt]

                  const isSelected = answer?.selected_answer === opt
                  const isCorrectOpt = opt === question.correct_answer

                  return (
                    <div
                      key={opt}
                      className={cn(
                        'flex items-start gap-3 px-3 py-2.5 rounded-xl text-sm',
                        isCorrectOpt && 'bg-green-500/15 border border-green-500/30 text-green-300',
                        isSelected && !isCorrectOpt && 'bg-red-500/15 border border-red-500/30 text-red-300',
                        !isSelected && !isCorrectOpt && 'text-slate-600',
                      )}
                    >
                      <span className="font-semibold flex-shrink-0">{opt}.</span>
                      <span>{optText}</span>
                      {isSelected && !isCorrectOpt && (
                        <XCircle className="w-4 h-4 ml-auto flex-shrink-0" />
                      )}
                      {isCorrectOpt && (
                        <CheckCircle className="w-4 h-4 ml-auto flex-shrink-0 text-green-400" />
                      )}
                    </div>
                  )
                })}
              </div>

              {/* Explanation */}
              {question.explanation && (
                <div className="bg-blue-500/5 border border-blue-500/20 rounded-xl p-3">
                  <p className="text-blue-400 text-xs font-medium mb-1">{t('explanation')}</p>
                  <p className="text-slate-400 text-xs leading-relaxed">{question.explanation}</p>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
