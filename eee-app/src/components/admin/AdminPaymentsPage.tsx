'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { CheckCircle, XCircle, Eye, Loader2, Filter } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import { useLanguageStore } from '@/store/languageStore'
import toast from 'react-hot-toast'

interface Payment {
  id: string
  amount: number
  payment_method: string
  screenshot_url?: string
  status: string
  created_at: string
  users?: { id: string; full_name: string; email: string }
  departments?: { id: string; name_en: string }
}

interface AdminPaymentsPageProps {
  payments: Payment[]
}

export function AdminPaymentsPage({ payments: initialPayments }: AdminPaymentsPageProps) {
  const [payments, setPayments] = useState(initialPayments)
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending')
  const [processing, setProcessing] = useState<string | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const { t } = useLanguageStore()
  const supabase = createClient()

  const filtered = payments.filter(p => filter === 'all' || p.status === filter)

  const handleApprove = async (payment: Payment) => {
    setProcessing(payment.id)

    try {
      // Update payment status
      const { error: payError } = await supabase
        .from('payments')
        .update({ status: 'approved', verified_at: new Date().toISOString() })
        .eq('id', payment.id)

      if (payError) throw payError

      // Unlock department for user
      const { error: unlockError } = await supabase
        .from('unlock_requests')
        .upsert({
          user_id: payment.users!.id,
          department_id: payment.departments!.id,
          payment_id: payment.id,
          status: 'unlocked',
          device_fingerprint: 'admin-approved',
          unlocked_at: new Date().toISOString(),
        }, { onConflict: 'user_id,department_id' })

      if (unlockError) throw unlockError

      // Update local state
      setPayments(prev => prev.map(p =>
        p.id === payment.id ? { ...p, status: 'approved' } : p
      ))

      // Log admin action
      const { data: { user } } = await supabase.auth.getUser()
      if (user) {
        await supabase.from('admin_logs').insert({
          admin_id: user.id,
          action: 'approve_payment',
          entity_type: 'payment',
          entity_id: payment.id,
          details: { user_id: payment.users?.id, department_id: payment.departments?.id },
        })
      }

      toast.success(`Payment approved! ${payment.users?.full_name}'s access unlocked.`)
    } catch {
      toast.error(t('error'))
    } finally {
      setProcessing(null)
    }
  }

  const handleReject = async (paymentId: string) => {
    setProcessing(paymentId)

    try {
      await supabase
        .from('payments')
        .update({ status: 'rejected', verified_at: new Date().toISOString() })
        .eq('id', paymentId)

      setPayments(prev => prev.map(p =>
        p.id === paymentId ? { ...p, status: 'rejected' } : p
      ))

      toast.success('Payment rejected.')
    } catch {
      toast.error(t('error'))
    } finally {
      setProcessing(null)
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Payment Verification</h1>
        <p className="text-slate-400 text-sm mt-1">Review and approve payment requests</p>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {(['all', 'pending', 'approved', 'rejected'] as const).map(status => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={cn(
              'px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize',
              filter === status
                ? 'gradient-blue text-white'
                : 'glass text-slate-400 hover:text-white border border-white/10'
            )}
          >
            {status} ({payments.filter(p => status === 'all' || p.status === status).length})
          </button>
        ))}
      </div>

      {/* Payments list */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="glass-card rounded-3xl p-8 text-center">
            <p className="text-slate-500">{t('noData')}</p>
          </div>
        ) : (
          filtered.map((payment, i) => (
            <motion.div
              key={payment.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              className="glass-card rounded-3xl p-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                {/* User info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-white font-semibold text-sm">{payment.users?.full_name}</span>
                    <span className={cn(
                      'px-2 py-0.5 rounded-lg text-xs font-medium',
                      payment.status === 'approved' && 'bg-green-500/15 text-green-400',
                      payment.status === 'pending' && 'bg-orange-500/15 text-orange-400',
                      payment.status === 'rejected' && 'bg-red-500/15 text-red-400',
                    )}>
                      {payment.status}
                    </span>
                  </div>
                  <p className="text-slate-500 text-xs">{payment.users?.email}</p>
                  <div className="flex items-center gap-3 mt-1.5">
                    <span className="text-slate-400 text-xs">Dept: {payment.departments?.name_en}</span>
                    <span className="text-slate-600 text-xs">•</span>
                    <span className="text-white text-xs font-medium">{payment.amount} ETB via {payment.payment_method}</span>
                  </div>
                  <p className="text-slate-600 text-xs mt-1">
                    {new Date(payment.created_at).toLocaleString()}
                  </p>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {/* View screenshot */}
                  {payment.screenshot_url && (
                    <button
                      onClick={() => setPreviewUrl(payment.screenshot_url!)}
                      className="p-2.5 glass rounded-xl border border-white/15 text-slate-400 hover:text-white transition-colors"
                      title="View screenshot"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  )}

                  {payment.status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleApprove(payment)}
                        disabled={!!processing}
                        className="flex items-center gap-1.5 px-4 py-2.5 bg-green-600/80 hover:bg-green-600 text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-50"
                      >
                        {processing === payment.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <CheckCircle className="w-4 h-4" />
                        )}
                        {t('approve')}
                      </button>

                      <button
                        onClick={() => handleReject(payment.id)}
                        disabled={!!processing}
                        className="flex items-center gap-1.5 px-4 py-2.5 bg-red-600/80 hover:bg-red-600 text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-50"
                      >
                        <XCircle className="w-4 h-4" />
                        {t('reject')}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Screenshot preview modal */}
      {previewUrl && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
          onClick={() => setPreviewUrl(null)}
        >
          <div className="relative max-w-lg w-full" onClick={e => e.stopPropagation()}>
            <button
              onClick={() => setPreviewUrl(null)}
              className="absolute -top-10 right-0 text-white hover:text-slate-300"
            >
              Close ✕
            </button>
            <img
              src={previewUrl}
              alt="Payment screenshot"
              className="w-full rounded-3xl"
            />
          </div>
        </div>
      )}
    </div>
  )
}
