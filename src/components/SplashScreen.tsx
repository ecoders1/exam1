'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'

export function SplashScreen() {
  const router = useRouter()
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false)
      setTimeout(() => {
        router.replace('/landing')
      }, 500)
    }, 3000)

    return () => clearTimeout(timer)
  }, [router])

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 splash-bg flex flex-col items-center justify-center z-50"
        >
          {/* Animated background orbs */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.3, 0.5, 0.3],
              }}
              transition={{ duration: 4, repeat: Infinity }}
              className="absolute top-1/4 left-1/4 w-64 h-64 bg-blue-600/20 rounded-full blur-3xl"
            />
            <motion.div
              animate={{
                scale: [1.2, 1, 1.2],
                opacity: [0.2, 0.4, 0.2],
              }}
              transition={{ duration: 5, repeat: Infinity }}
              className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-600/20 rounded-full blur-3xl"
            />
          </div>

          {/* Globe SVG */}
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
            className="relative mb-8"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              className="w-28 h-28"
            >
              <svg viewBox="0 0 100 100" className="w-full h-full" fill="none">
                {/* Outer glow */}
                <circle cx="50" cy="50" r="48" stroke="rgba(59,130,246,0.3)" strokeWidth="1" />
                {/* Globe */}
                <circle cx="50" cy="50" r="40" fill="rgba(30,58,138,0.6)" stroke="rgba(59,130,246,0.8)" strokeWidth="1.5" />
                {/* Latitude lines */}
                <ellipse cx="50" cy="50" rx="40" ry="15" stroke="rgba(147,197,253,0.4)" strokeWidth="0.8" fill="none" />
                <ellipse cx="50" cy="50" rx="40" ry="28" stroke="rgba(147,197,253,0.3)" strokeWidth="0.8" fill="none" />
                {/* Longitude lines */}
                <line x1="50" y1="10" x2="50" y2="90" stroke="rgba(147,197,253,0.4)" strokeWidth="0.8" />
                <path d="M50 10 Q65 30 65 50 Q65 70 50 90" stroke="rgba(147,197,253,0.3)" strokeWidth="0.8" fill="none" />
                <path d="M50 10 Q35 30 35 50 Q35 70 50 90" stroke="rgba(147,197,253,0.3)" strokeWidth="0.8" fill="none" />
                {/* Horizontal line */}
                <line x1="10" y1="50" x2="90" y2="50" stroke="rgba(147,197,253,0.4)" strokeWidth="0.8" />
                {/* Continent shapes simplified */}
                <path d="M35 35 Q40 30 50 33 Q58 35 60 42 Q55 48 50 45 Q42 43 38 40 Z"
                  fill="rgba(16,185,129,0.7)" opacity="0.8" />
                <path d="M55 55 Q62 52 65 58 Q63 65 58 65 Q53 62 55 55 Z"
                  fill="rgba(16,185,129,0.7)" opacity="0.8" />
                <path d="M28 52 Q32 48 36 53 Q35 60 30 60 Q26 56 28 52 Z"
                  fill="rgba(16,185,129,0.7)" opacity="0.8" />
                {/* Shimmer effect */}
                <circle cx="35" cy="35" r="5" fill="rgba(255,255,255,0.1)" />
              </svg>
            </motion.div>

            {/* Orbiting dot */}
            <motion.div
              animate={{ rotate: -360 }}
              transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-0"
              style={{ transformOrigin: 'center' }}
            >
              <div className="absolute top-0 left-1/2 w-3 h-3 bg-blue-400 rounded-full -translate-x-1/2 -translate-y-1 shadow-lg shadow-blue-400/50" />
            </motion.div>
          </motion.div>

          {/* App Name */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.6 }}
            className="text-center"
          >
            <h1 className="text-4xl font-bold text-gradient mb-2">
              Exit Exam
            </h1>
            <h2 className="text-2xl font-semibold text-blue-300 tracking-widest uppercase">
              Ethiopia
            </h2>
          </motion.div>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1, duration: 0.6 }}
            className="mt-4 text-slate-400 text-sm tracking-wide"
          >
            Your Gateway to Academic Success
          </motion.p>

          {/* Loading dots */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="flex gap-2 mt-12"
          >
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                animate={{
                  scale: [1, 1.4, 1],
                  opacity: [0.4, 1, 0.4],
                }}
                transition={{
                  duration: 0.8,
                  repeat: Infinity,
                  delay: i * 0.15,
                }}
                className="w-2 h-2 bg-blue-400 rounded-full"
              />
            ))}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
