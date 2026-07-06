'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, Mail, Lock, Globe } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { generateDeviceFingerprint } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useLanguageStore } from '@/store/languageStore'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import toast from 'react-hot-toast'

const signInSchema = z.object({
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

type SignInForm = z.infer<typeof signInSchema>

export default function SignInPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { t } = useLanguageStore()
  const supabase = createClient()

  const { register, handleSubmit, formState: { errors }, setError } = useForm<SignInForm>({
    resolver: zodResolver(signInSchema),
  })

  const onSubmit = async (data: SignInForm) => {
    setLoading(true)
    try {
      const currentFingerprint = generateDeviceFingerprint()

      const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      })

      if (authError) {
        setError('email', { message: t('invalidCredentials') })
        return
      }

      if (authData.user) {
        // Check device restriction
        const { data: userData } = await supabase
          .from('users')
          .select('device_fingerprint, role')
          .eq('id', authData.user.id)
          .single()

        if (userData) {
          // If user already has a registered device fingerprint and it doesn't match current
          if (
            userData.device_fingerprint &&
            userData.device_fingerprint !== currentFingerprint &&
            userData.role !== 'admin'
          ) {
            // Check active device in devices table
            const { data: activeDevice } = await supabase
              .from('devices')
              .select('id')
              .eq('user_id', authData.user.id)
              .eq('is_active', true)
              .single()

            if (activeDevice) {
              await supabase.auth.signOut()
              toast.error(t('deviceRestricted'), { duration: 6000 })
              return
            }
          }

          // Update device fingerprint if new or same device
          await supabase.from('users').update({
            device_fingerprint: currentFingerprint,
            device_info: navigator.userAgent,
          }).eq('id', authData.user.id)

          // Upsert device record
          await supabase.from('devices').upsert({
            user_id: authData.user.id,
            device_fingerprint: currentFingerprint,
            device_info: navigator.userAgent,
            is_active: true,
            last_active: new Date().toISOString(),
          }, { onConflict: 'user_id' })

          // Redirect based on role
          if (userData.role === 'admin') {
            router.replace('/admin')
          } else {
            router.replace('/home')
          }
        }
      }
    } catch {
      toast.error(t('error'))
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      {/* Language switcher */}
      <div className="absolute top-4 right-4">
        <LanguageSwitcher />
      </div>

      {/* Logo */}
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.4 }}
        className="flex items-center gap-2 mb-8"
      >
        <div className="w-10 h-10 rounded-2xl gradient-blue flex items-center justify-center">
          <Globe className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="text-white font-bold text-lg leading-tight">Exit Exam</div>
          <div className="text-blue-400 text-xs">Ethiopia</div>
        </div>
      </motion.div>

      {/* Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="w-full max-w-md glass-card rounded-3xl p-8"
      >
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-white">{t('welcomeBack')} 👋</h1>
          <p className="text-slate-400 text-sm mt-1">{t('enterDetails')}</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input
            label={t('email')}
            type="email"
            placeholder="john@example.com"
            leftIcon={<Mail className="w-4 h-4" />}
            error={errors.email?.message}
            autoComplete="email"
            {...register('email')}
          />

          <Input
            label={t('password')}
            type={showPassword ? 'text' : 'password'}
            placeholder="Enter your password"
            leftIcon={<Lock className="w-4 h-4" />}
            rightIcon={
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="hover:text-white transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            }
            error={errors.password?.message}
            autoComplete="current-password"
            {...register('password')}
          />

          <div className="flex justify-end">
            <Link href="/forgot-password" className="text-blue-400 hover:text-blue-300 text-sm">
              {t('forgotPassword')}
            </Link>
          </div>

          <Button
            type="submit"
            fullWidth
            size="lg"
            loading={loading}
          >
            {t('signIn')}
          </Button>
        </form>

        <p className="text-center text-slate-500 text-sm mt-6">
          {t('noAccount')}{' '}
          <Link href="/sign-up" className="text-blue-400 hover:text-blue-300 font-medium">
            {t('createAccount')}
          </Link>
        </p>
      </motion.div>
    </div>
  )
}
