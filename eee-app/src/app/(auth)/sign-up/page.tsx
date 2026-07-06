'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, User, Mail, Lock, Globe } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { generateDeviceFingerprint } from '@/lib/utils'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useLanguageStore } from '@/store/languageStore'
import { LanguageSwitcher } from '@/components/ui/LanguageSwitcher'
import toast from 'react-hot-toast'

const signUpSchema = z.object({
  full_name: z.string().min(6, 'Name must be at least 6 characters'),
  email: z.string().email('Please enter a valid email'),
  password: z.string().min(6, 'Password must be at least 6 characters')
    .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
    .regex(/[0-9]/, 'Password must contain at least one number'),
})

type SignUpForm = z.infer<typeof signUpSchema>

export default function SignUpPage() {
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const { t } = useLanguageStore()
  const supabase = createClient()

  const { register, handleSubmit, formState: { errors }, setError } = useForm<SignUpForm>({
    resolver: zodResolver(signUpSchema),
  })

  const onSubmit = async (data: SignUpForm) => {
    setLoading(true)
    try {
      const deviceFingerprint = generateDeviceFingerprint()
      const deviceInfo = navigator.userAgent

      // Check if email already exists
      const { data: existingUser } = await supabase
        .from('users')
        .select('id')
        .eq('email', data.email)
        .single()

      if (existingUser) {
        setError('email', { message: t('emailTaken') })
        return
      }

      // Sign up with Supabase Auth
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            full_name: data.full_name,
            device_fingerprint: deviceFingerprint,
          },
        },
      })

      if (authError) {
        if (authError.message.includes('already registered')) {
          setError('email', { message: t('emailTaken') })
        } else {
          toast.error(authError.message)
        }
        return
      }

      if (authData.user) {
        // Insert user record
        await supabase.from('users').insert({
          id: authData.user.id,
          email: data.email,
          full_name: data.full_name,
          role: 'user',
          device_fingerprint: deviceFingerprint,
          device_info: deviceInfo,
          is_active: true,
        })

        // Insert device record
        await supabase.from('devices').insert({
          user_id: authData.user.id,
          device_fingerprint: deviceFingerprint,
          device_info: deviceInfo,
          is_active: true,
        })

        toast.success('Account created successfully!')
        router.replace('/home')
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
          <h1 className="text-2xl font-bold text-white">{t('createAccount')}</h1>
          <p className="text-slate-400 text-sm mt-1">{t('createDetails')}</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          <Input
            label={t('fullName')}
            placeholder="John Doe"
            leftIcon={<User className="w-4 h-4" />}
            error={errors.full_name?.message}
            autoComplete="name"
            {...register('full_name')}
          />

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
            placeholder="Min. 6 characters"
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
            autoComplete="new-password"
            {...register('password')}
          />

          <Button
            type="submit"
            fullWidth
            size="lg"
            loading={loading}
            className="mt-2"
          >
            {t('createAccount')}
          </Button>
        </form>

        <p className="text-center text-slate-500 text-sm mt-6">
          {t('hasAccount')}{' '}
          <Link href="/sign-in" className="text-blue-400 hover:text-blue-300 font-medium">
            {t('signIn')}
          </Link>
        </p>
      </motion.div>

      {/* Terms */}
      <p className="text-slate-600 text-xs text-center mt-6 max-w-xs">
        By creating an account, you agree to our{' '}
        <Link href="/terms" className="text-slate-500 hover:text-slate-400">Terms</Link>
        {' '}and{' '}
        <Link href="/privacy" className="text-slate-500 hover:text-slate-400">Privacy Policy</Link>
      </p>
    </div>
  )
}
