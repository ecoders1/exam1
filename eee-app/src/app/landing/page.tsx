'use client'

import { motion } from 'framer-motion'
import Link from 'next/link'
import { ArrowRight, BookOpen, Users, Award, Zap, Globe } from 'lucide-react'
import { useLanguageStore } from '@/store/languageStore'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'

const stats = [
  { icon: BookOpen, value: '10,000+', label: 'Questions' },
  { icon: Users, value: '50,000+', label: 'Students' },
  { icon: Award, value: '95%', label: 'Pass Rate' },
  { icon: Zap, value: 'Offline', label: 'Support' },
]

export default function LandingPage() {
  const { t } = useLanguageStore()

  const handleTelegram = () => {
    window.open('https://t.me/exitexamethiopia1', '_blank')
  }

  return (
    <div className="min-h-screen gradient-bg relative overflow-hidden">
      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-20%] right-[-10%] w-96 h-96 bg-blue-600/10 rounded-full blur-3xl" />
        <div className="absolute bottom-[-10%] left-[-10%] w-80 h-80 bg-purple-600/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-blue-900/5 rounded-full blur-3xl" />
      </div>

      {/* Top nav */}
      <nav className="relative z-10 flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <Globe className="w-6 h-6 text-blue-400" />
          <span className="text-white font-bold text-lg hidden sm:block">EEE</span>
        </div>
        <div className="flex items-center gap-3">
          <LanguageSwitcher />
          <Link
            href="/sign-in"
            className="text-slate-300 hover:text-white text-sm transition-colors"
          >
            {t('signIn')}
          </Link>
        </div>
      </nav>

      {/* Hero section */}
      <main className="relative z-10 flex flex-col items-center justify-center px-6 pt-8 pb-20">
        
        {/* Logo */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 150, damping: 12 }}
          className="relative mb-8"
        >
          <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-3xl glass-card flex items-center justify-center glow">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}
            >
              <Globe className="w-12 h-12 sm:w-16 sm:h-16 text-blue-400" />
            </motion.div>
          </div>
          <motion.div
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute -top-2 -right-2 w-6 h-6 bg-green-400 rounded-full border-2 border-slate-900"
          />
        </motion.div>

        {/* Title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-center mb-4"
        >
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-gradient leading-tight mb-3">
            Exit Exam
          </h1>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-black text-white leading-tight">
            Ethiopia
          </h2>
        </motion.div>

        {/* Description */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-slate-400 text-center text-base sm:text-lg max-w-md mb-10 leading-relaxed"
        >
          {t('appDescription')}. Master your subjects with AI-powered practice exams and detailed explanations.
        </motion.p>

        {/* CTA Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="flex flex-col sm:flex-row gap-4 w-full max-w-sm"
        >
          <Link
            href="/sign-up"
            className="flex-1 flex items-center justify-center gap-2 px-8 py-4 rounded-2xl gradient-blue text-white font-semibold text-base shadow-lg shadow-blue-600/30 hover:shadow-blue-600/50 transition-all hover:scale-105 active:scale-95"
          >
            {t('getStartedFree')}
            <ArrowRight className="w-4 h-4" />
          </Link>
          
          <button
            onClick={handleTelegram}
            className="flex-1 flex items-center justify-center gap-2 px-8 py-4 rounded-2xl glass-card text-white font-semibold text-base hover:bg-white/15 transition-all hover:scale-105 active:scale-95 border border-white/20"
          >
            <svg className="w-5 h-5 text-blue-400" viewBox="0 0 24 24" fill="currentColor">
              <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
            </svg>
            {t('telegramChannel')}
          </button>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-16 w-full max-w-2xl"
        >
          {stats.map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1 + i * 0.1 }}
              className="glass-card rounded-2xl p-4 text-center"
            >
              <stat.icon className="w-6 h-6 text-blue-400 mx-auto mb-2" />
              <div className="text-white font-bold text-lg">{stat.value}</div>
              <div className="text-slate-500 text-xs">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>

        {/* Features */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3 }}
          className="mt-16 w-full max-w-2xl"
        >
          <h3 className="text-white text-xl font-bold text-center mb-8">Why Choose EEE?</h3>
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              {
                icon: '🎯',
                title: 'Targeted Practice',
                desc: 'Department-specific questions from past years'
              },
              {
                icon: '📱',
                title: 'Works Offline',
                desc: 'Download once, study anywhere without internet'
              },
              {
                icon: '🤖',
                title: 'AI-Powered',
                desc: 'Smart MCQ generation from study materials'
              },
            ].map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.4 + i * 0.1 }}
                className="glass-card rounded-2xl p-5 text-center"
              >
                <div className="text-3xl mb-3">{feature.icon}</div>
                <div className="text-white font-semibold text-sm mb-1">{feature.title}</div>
                <div className="text-slate-500 text-xs">{feature.desc}</div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Already have account */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.6 }}
          className="mt-10 text-slate-500 text-sm"
        >
          {t('hasAccount')}{' '}
          <Link href="/sign-in" className="text-blue-400 hover:text-blue-300 font-medium">
            {t('signIn')}
          </Link>
        </motion.p>
      </main>
    </div>
  )
}
