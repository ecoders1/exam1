'use client'

import { motion } from 'framer-motion'
import { Bookmark, Clock, Info } from 'lucide-react'
import type { Question } from '@/types'
import { cn } from '@/lib/utils'
import { useLanguageStore } from '@/store/languageStore'

interface ExamQuestionProps {
  question: Question
  selectedAnswer: 'A' | 'B' | 'C' | 'D' | null
  onAnswer: (ans: 'A' | 'B' | 'C' | 'D') => void
  showExplanation: boolean
  isBookmarked: boolean
  isReviewLater: boolean
  onToggleBookmark: () => void
  onToggleReviewLater: () => void
}

const OPTIONS: ('A' | 'B' | 'C' | 'D')[] = ['A', 'B', 'C', 'D']

export function ExamQuestion({
  question,
  selectedAnswer,
  onAnswer,
  showExplanation,
  isBookmarked,
  isReviewLater,
  onToggleBookmark,
  onToggleReviewLater,
}: ExamQuestionProps) {
  const { t } = useLanguageStore()

  const getOptionText = (opt: 'A' | 'B' | 'C' | 'D') => {
    const map = {
      A: question.option_a,
      B: question.option_b,
      C: question.option_c,
      D: question.option_d,
    }
    return map[opt]
  }

  const getOptionStyle = (opt: 'A' | 'B' | 'C' | 'D') => {
    if (!selectedAnswer) {
      return 'border-white/15 hover:border-blue-500/50 hover:bg-blue-500/5 cursor-pointer'
    }

    if (opt === question.correct_answer && showExplanation) {
      return 'border-green-500/50 bg-green-500/10 cursor-default'
    }

    if (opt === selectedAnswer) {
      if (selectedAnswer === question.correct_answer) {
        return 'border-green-500/50 bg-green-500/10 cursor-default'
      }
      return 'border-red-500/50 bg-red-500/10 cursor-default'
    }

    return 'border-white/10 opacity-60 cursor-default'
  }

  return (
    <div className="max-w-2xl mx-auto px-4 pt-6">
      {/* Question card */}
      <div className="glass-card rounded-3xl p-6 mb-4">
        {/* Question meta */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            {question.topic && (
              <span className="px-2.5 py-1 bg-blue-500/15 border border-blue-500/25 rounded-xl text-blue-400 text-xs">
                {question.topic}
              </span>
            )}
            <span className={cn(
              'px-2.5 py-1 rounded-xl text-xs',
              question.difficulty === 'easy' && 'bg-green-500/15 border border-green-500/25 text-green-400',
              question.difficulty === 'medium' && 'bg-orange-500/15 border border-orange-500/25 text-orange-400',
              question.difficulty === 'hard' && 'bg-red-500/15 border border-red-500/25 text-red-400',
            )}>
              {question.difficulty}
            </span>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2">
            <button
              onClick={onToggleReviewLater}
              className={cn(
                'p-2 rounded-xl transition-colors',
                isReviewLater ? 'text-orange-400 bg-orange-500/15' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
              )}
              title={t('reviewLater')}
            >
              <Clock className="w-4 h-4" />
            </button>
            <button
              onClick={onToggleBookmark}
              className={cn(
                'p-2 rounded-xl transition-colors',
                isBookmarked ? 'text-yellow-400 bg-yellow-500/15' : 'text-slate-500 hover:text-slate-300 hover:bg-white/5'
              )}
              title={t('bookmark')}
            >
              <Bookmark className={cn('w-4 h-4', isBookmarked && 'fill-current')} />
            </button>
          </div>
        </div>

        {/* Question text */}
        <p className="text-white text-base leading-relaxed font-medium">
          {question.question_text}
        </p>
      </div>

      {/* Options */}
      <div className="space-y-3">
        {OPTIONS.map((opt) => (
          <motion.button
            key={opt}
            whileTap={!selectedAnswer ? { scale: 0.98 } : {}}
            onClick={() => !selectedAnswer && onAnswer(opt)}
            className={cn(
              'w-full glass rounded-2xl p-4 text-left transition-all border flex items-start gap-4',
              getOptionStyle(opt)
            )}
          >
            {/* Option letter */}
            <div className={cn(
              'w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-sm',
              !selectedAnswer && 'bg-white/10 text-white',
              selectedAnswer && opt === question.correct_answer && showExplanation && 'bg-green-500 text-white',
              selectedAnswer === opt && selectedAnswer !== question.correct_answer && 'bg-red-500 text-white',
              selectedAnswer && opt !== selectedAnswer && opt !== question.correct_answer && 'bg-white/5 text-slate-600',
            )}>
              {opt}
            </div>

            {/* Option text */}
            <p className={cn(
              'flex-1 text-sm leading-relaxed pt-0.5',
              !selectedAnswer && 'text-slate-200',
              selectedAnswer && opt === question.correct_answer && showExplanation && 'text-green-300',
              selectedAnswer === opt && selectedAnswer !== question.correct_answer && 'text-red-300',
              selectedAnswer && opt !== selectedAnswer && opt !== question.correct_answer && 'text-slate-600',
            )}>
              {getOptionText(opt)}
            </p>
          </motion.button>
        ))}
      </div>

      {/* Explanation */}
      {showExplanation && selectedAnswer && question.explanation && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-4 glass-card rounded-2xl p-4 border border-blue-500/20 bg-blue-500/5"
        >
          <div className="flex items-center gap-2 mb-2">
            <Info className="w-4 h-4 text-blue-400" />
            <span className="text-blue-400 text-sm font-medium">{t('explanation')}</span>
          </div>
          <p className="text-slate-300 text-sm leading-relaxed">{question.explanation}</p>
        </motion.div>
      )}
    </div>
  )
}
