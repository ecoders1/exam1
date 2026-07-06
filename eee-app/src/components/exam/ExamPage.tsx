'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useRouter } from 'next/navigation'
import { shuffleArray } from '@/lib/utils'
import { ExamQuestion } from './ExamQuestion'
import { ExamHeader } from './ExamHeader'
import { ExamResults } from './ExamResults'
import { ExamStartScreen } from './ExamStartScreen'
import { ExamProtection } from './ExamProtection'
import type { Question, UserAnswer } from '@/types'
import { createClient } from '@/lib/supabase/client'
import { saveExamAttemptOffline } from '@/lib/db/indexeddb'
import toast from 'react-hot-toast'

interface ExamPageProps {
  questions: Question[]
  userId: string
  departmentId?: string
  yearId?: string
  isSample: boolean
  showExplanationImmediately: boolean
  passPercentage: number
}

export function ExamPage({
  questions,
  userId,
  departmentId,
  yearId,
  isSample,
  showExplanationImmediately,
  passPercentage,
}: ExamPageProps) {
  const router = useRouter()
  const [phase, setPhase] = useState<'start' | 'exam' | 'results'>('start')
  const [shuffledQuestions, setShuffledQuestions] = useState<Question[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState<Map<string, UserAnswer>>(new Map())
  const [timeElapsed, setTimeElapsed] = useState(0)
  const [bookmarked, setBookmarked] = useState<Set<string>>(new Set())
  const [reviewLater, setReviewLater] = useState<Set<string>>(new Set())
  const [submitting, setSubmitting] = useState(false)
  const timerRef = useRef<NodeJS.Timeout | null>(null)
  const supabase = createClient()

  const startExam = () => {
    const shuffled = shuffleArray(questions)
    setShuffledQuestions(shuffled)
    setPhase('exam')
  }

  useEffect(() => {
    if (phase === 'exam') {
      timerRef.current = setInterval(() => {
        setTimeElapsed(prev => prev + 1)
      }, 1000)
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current)
    }
  }, [phase])

  const handleAnswer = useCallback((questionId: string, selected: 'A' | 'B' | 'C' | 'D') => {
    const question = shuffledQuestions.find(q => q.id === questionId)
    if (!question) return

    setAnswers(prev => {
      const newAnswers = new Map(prev)
      newAnswers.set(questionId, {
        question_id: questionId,
        selected_answer: selected,
        is_correct: selected === question.correct_answer,
        is_bookmarked: bookmarked.has(questionId),
        is_review_later: reviewLater.has(questionId),
        time_spent: 0,
      })
      return newAnswers
    })
  }, [shuffledQuestions, bookmarked, reviewLater])

  const handleSubmit = async () => {
    if (timerRef.current) clearInterval(timerRef.current)
    setSubmitting(true)

    try {
      const answersArray = Array.from(answers.values())
      const correct = answersArray.filter(a => a.is_correct).length
      const wrong = answersArray.filter(a => !a.is_correct && a.selected_answer !== null).length
      const skipped = shuffledQuestions.length - answersArray.filter(a => a.selected_answer !== null).length
      const percentage = (correct / shuffledQuestions.length) * 100
      const passed = percentage >= passPercentage

      const attempt = {
        id: crypto.randomUUID(),
        user_id: userId,
        department_id: departmentId || null,
        exam_year_id: yearId || null,
        is_sample: isSample,
        started_at: new Date(Date.now() - timeElapsed * 1000).toISOString(),
        completed_at: new Date().toISOString(),
        total_questions: shuffledQuestions.length,
        answered_questions: answersArray.filter(a => a.selected_answer !== null).length,
        correct_answers: correct,
        wrong_answers: wrong,
        skipped_answers: skipped,
        score: correct,
        percentage,
        time_used: timeElapsed,
        passed,
      }

      // Try to save online
      try {
        await supabase.from('exam_attempts').insert(attempt)
      } catch {
        // Save offline for later sync
        await saveExamAttemptOffline(attempt)
      }

      setPhase('results')
    } catch {
      toast.error('Failed to save results')
    } finally {
      setSubmitting(false)
    }
  }

  if (phase === 'start') {
    return (
      <ExamStartScreen
        questionCount={questions.length}
        isSample={isSample}
        onStart={startExam}
      />
    )
  }

  if (phase === 'results') {
    const answersArray = Array.from(answers.values())
    const correct = answersArray.filter(a => a.is_correct).length
    const wrong = answersArray.filter(a => !a.is_correct && a.selected_answer !== null).length
    const skipped = shuffledQuestions.length - answersArray.filter(a => a.selected_answer !== null).length
    const percentage = (correct / shuffledQuestions.length) * 100

    return (
      <ExamResults
        questions={shuffledQuestions}
        answers={answers}
        correct={correct}
        wrong={wrong}
        skipped={skipped}
        percentage={percentage}
        timeUsed={timeElapsed}
        passed={percentage >= passPercentage}
        passPercentage={passPercentage}
        onRetry={() => {
          setAnswers(new Map())
          setCurrentIndex(0)
          setTimeElapsed(0)
          startExam()
        }}
        onExit={() => router.back()}
      />
    )
  }

  const currentQuestion = shuffledQuestions[currentIndex]
  const currentAnswer = answers.get(currentQuestion?.id)

  return (
    <ExamProtection>
      <div className="min-h-screen gradient-bg flex flex-col">
        <ExamHeader
          currentIndex={currentIndex}
          total={shuffledQuestions.length}
          timeElapsed={timeElapsed}
          answeredCount={answers.size}
          onSubmit={handleSubmit}
          submitting={submitting}
        />

        <div className="flex-1 overflow-y-auto pb-6">
          <AnimatePresence mode="wait">
            {currentQuestion && (
              <motion.div
                key={currentQuestion.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.2 }}
              >
                <ExamQuestion
                  question={currentQuestion}
                  selectedAnswer={currentAnswer?.selected_answer || null}
                  onAnswer={(ans) => handleAnswer(currentQuestion.id, ans)}
                  showExplanation={showExplanationImmediately && !!currentAnswer?.selected_answer}
                  isBookmarked={bookmarked.has(currentQuestion.id)}
                  isReviewLater={reviewLater.has(currentQuestion.id)}
                  onToggleBookmark={() => {
                    setBookmarked(prev => {
                      const next = new Set(prev)
                      if (next.has(currentQuestion.id)) next.delete(currentQuestion.id)
                      else next.add(currentQuestion.id)
                      return next
                    })
                  }}
                  onToggleReviewLater={() => {
                    setReviewLater(prev => {
                      const next = new Set(prev)
                      if (next.has(currentQuestion.id)) next.delete(currentQuestion.id)
                      else next.add(currentQuestion.id)
                      return next
                    })
                  }}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Navigation */}
        <div className="glass border-t border-white/10 p-4">
          <div className="flex gap-3 max-w-lg mx-auto">
            <button
              onClick={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
              disabled={currentIndex === 0}
              className="flex-1 py-3 glass rounded-2xl text-white font-medium disabled:opacity-40 hover:bg-white/10 transition-colors"
            >
              ← Previous
            </button>

            {currentIndex === shuffledQuestions.length - 1 ? (
              <button
                onClick={handleSubmit}
                disabled={submitting}
                className="flex-1 py-3 gradient-blue rounded-2xl text-white font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                Submit
              </button>
            ) : (
              <button
                onClick={() => setCurrentIndex(Math.min(shuffledQuestions.length - 1, currentIndex + 1))}
                className="flex-1 py-3 gradient-blue rounded-2xl text-white font-medium hover:opacity-90 transition-opacity"
              >
                Next →
              </button>
            )}
          </div>
        </div>
      </div>
    </ExamProtection>
  )
}
