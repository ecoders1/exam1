'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, Upload, ExternalLink, Check, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { useLanguageStore } from '@/store/languageStore'
import { Button } from '@/components/ui/Button'
import type { Department } from '@/types'
import toast from 'react-hot-toast'

interface PaymentDialogProps {
  department: Department
  price: number
  userId: string
  onClose: () => void
}

export function PaymentDialog({ department, price, userId, onClose }: PaymentDialogProps) {
  const [uploading, setUploading] = useState(false)
  const [screenshot, setScreenshot] = useState<File | null>(null)
  const [paymentMethod, setPaymentMethod] = useState<string>('CBE')
  const { t, language } = useLanguageStore()
  const supabase = createClient()

  const accounts = [
    { method: 'CBE', account: '1000458067857', label: t('cbeAccount') },
    { method: 'Telebirr', account: '0943133184', label: t('telebirrAccount') },
    { method: 'CBE Birr', account: '0991575614', label: t('cbeBirrAccount') },
  ]

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setScreenshot(e.target.files[0])
    }
  }

  const handleSubmit = async () => {
    if (!screenshot) {
      toast.error(t('screenshotRequired'))
      return
    }

    setUploading(true)

    try {
      // Upload screenshot to Supabase Storage
      const fileName = `${userId}_${department.id}_${Date.now()}.${screenshot.name.split('.').pop()}`
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('payment-screenshots')
        .upload(fileName, screenshot)

      if (uploadError) throw uploadError

      const { data: { publicUrl } } = supabase.storage
        .from('payment-screenshots')
        .getPublicUrl(uploadData.path)

      // Create payment record
      const { data: payment, error: paymentError } = await supabase
        .from('payments')
        .insert({
          user_id: userId,
          department_id: department.id,
          amount: price,
          payment_method: paymentMethod,
          screenshot_url: publicUrl,
          status: 'pending',
        })
        .select()
        .single()

      if (paymentError) throw paymentError

      // Create or update unlock request
      await supabase.from('unlock_requests').upsert({
        user_id: userId,
        department_id: department.id,
        payment_id: payment.id,
        status: 'pending',
        device_fingerprint: 'web', // Will be updated on approval
      }, { onConflict: 'user_id,department_id' })

      toast.success(t('paymentSubmitted'))

      // Open Telegram
      window.open('https://t.me/milkibn', '_blank')

      onClose()
    } catch {
      toast.error(t('error'))
    } finally {
      setUploading(false)
    }
  }

  const nameKey = `name_${language}` as keyof Department
  const deptName = department[nameKey] as string || department.name_en

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        />

        {/* Dialog */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className="relative w-full max-w-lg glass-card rounded-3xl p-6 max-h-[90vh] overflow-y-auto"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-xl hover:bg-white/10 transition-colors text-slate-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="mb-6">
            <h2 className="text-xl font-bold text-white">{t('unlockContent')}</h2>
            <p className="text-slate-400 text-sm mt-1">{deptName}</p>
          </div>

          {/* Price */}
          <div className="glass rounded-2xl p-4 mb-6 border border-blue-500/20 bg-blue-500/5">
            <div className="text-slate-400 text-sm mb-1">{t('price')}</div>
            <div className="text-3xl font-bold text-white">{price} <span className="text-lg text-slate-500">ETB</span></div>
          </div>

          {/* Payment instructions */}
          <div className="mb-6">
            <p className="text-slate-300 text-sm mb-4">{t('paymentInstructions')}</p>

            <div className="space-y-2">
              {accounts.map((acc) => (
                <button
                  key={acc.method}
                  onClick={() => setPaymentMethod(acc.method)}
                  className={`w-full glass rounded-2xl p-4 text-left transition-all ${
                    paymentMethod === acc.method
                      ? 'border-2 border-blue-500/50 bg-blue-500/10'
                      : 'border border-white/10 hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-white font-medium text-sm">{acc.label}</div>
                      <div className="text-slate-400 text-xs mt-0.5 font-mono">{acc.account}</div>
                    </div>
                    {paymentMethod === acc.method && (
                      <Check className="w-5 h-5 text-blue-400" />
                    )}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Screenshot upload */}
          <div className="mb-6">
            <label className="block text-slate-300 text-sm font-medium mb-3">
              {t('uploadScreenshot')}
            </label>

            <div className="relative">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="screenshot-upload"
              />
              <label
                htmlFor="screenshot-upload"
                className="block glass rounded-2xl p-6 border-2 border-dashed border-white/20 hover:border-blue-500/50 cursor-pointer transition-all text-center"
              >
                {screenshot ? (
                  <div className="flex items-center justify-center gap-2 text-green-400">
                    <Check className="w-5 h-5" />
                    <span className="text-sm">{screenshot.name}</span>
                  </div>
                ) : (
                  <div className="text-slate-400">
                    <Upload className="w-8 h-8 mx-auto mb-2" />
                    <p className="text-sm">Click to upload payment screenshot</p>
                    <p className="text-xs mt-1 text-slate-600">PNG, JPG up to 10MB</p>
                  </div>
                )}
              </label>
            </div>
          </div>

          {/* Telegram instructions */}
          <div className="glass rounded-2xl p-4 mb-6 border border-orange-500/20 bg-orange-500/5">
            <p className="text-slate-300 text-sm mb-2">{t('sendToTelegram')}</p>
            <a
              href="https://t.me/milkibn"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 text-sm font-medium flex items-center gap-1.5"
            >
              {t('telegramUsername')}
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>

          {/* Submit button */}
          <Button
            onClick={handleSubmit}
            disabled={!screenshot || uploading}
            loading={uploading}
            fullWidth
            size="lg"
          >
            {uploading ? t('processing') : `${t('submit')} & ${t('openTelegram')}`}
          </Button>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
