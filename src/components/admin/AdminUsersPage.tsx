'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Search, Smartphone, Trash2, Shield, Loader2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'
import { useLanguageStore } from '@/store/languageStore'
import type { User } from '@/types'
import toast from 'react-hot-toast'

interface AdminUsersPageProps {
  users: User[]
}

export function AdminUsersPage({ users: initialUsers }: AdminUsersPageProps) {
  const [users, setUsers] = useState(initialUsers)
  const [search, setSearch] = useState('')
  const [processing, setProcessing] = useState<string | null>(null)
  const { t } = useLanguageStore()
  const supabase = createClient()

  const filtered = users.filter(u =>
    u.full_name.toLowerCase().includes(search.toLowerCase()) ||
    u.email.toLowerCase().includes(search.toLowerCase())
  )

  const handleResetDevice = async (userId: string) => {
    if (!confirm('Reset this user\'s device? They will be able to log in from a new device.')) return
    setProcessing(userId)

    try {
      await supabase
        .from('users')
        .update({ device_fingerprint: null })
        .eq('id', userId)

      await supabase
        .from('devices')
        .delete()
        .eq('user_id', userId)

      setUsers(prev => prev.map(u =>
        u.id === userId ? { ...u, device_fingerprint: undefined } : u
      ))

      toast.success('Device reset successfully')
    } catch {
      toast.error(t('error'))
    } finally {
      setProcessing(null)
    }
  }

  const handleDeactivate = async (userId: string, isActive: boolean) => {
    setProcessing(userId)
    try {
      await supabase
        .from('users')
        .update({ is_active: !isActive })
        .eq('id', userId)

      setUsers(prev => prev.map(u =>
        u.id === userId ? { ...u, is_active: !isActive } : u
      ))

      toast.success(`User ${!isActive ? 'activated' : 'deactivated'}`)
    } catch {
      toast.error(t('error'))
    } finally {
      setProcessing(null)
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Users</h1>
          <p className="text-slate-400 text-sm mt-1">{users.length} total users</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
        <input
          type="text"
          placeholder="Search users..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full glass-card rounded-2xl pl-11 pr-4 py-3.5 text-white placeholder-slate-500 bg-white/5 border border-white/10 focus:border-blue-500/50 outline-none transition-all text-sm"
        />
      </div>

      {/* Users list */}
      <div className="space-y-2">
        {filtered.map((user, i) => (
          <motion.div
            key={user.id}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.03 }}
            className="glass-card rounded-2xl p-4 flex items-center gap-4"
          >
            {/* Avatar */}
            <div className="w-10 h-10 rounded-xl gradient-blue flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-sm">
                {user.full_name?.charAt(0).toUpperCase()}
              </span>
            </div>

            {/* User info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-white font-medium text-sm truncate">{user.full_name}</span>
                {user.role === 'admin' && (
                  <span className="px-2 py-0.5 bg-purple-500/20 border border-purple-500/30 rounded-lg text-purple-400 text-xs">Admin</span>
                )}
                {!user.is_active && (
                  <span className="px-2 py-0.5 bg-red-500/20 border border-red-500/30 rounded-lg text-red-400 text-xs">Inactive</span>
                )}
              </div>
              <p className="text-slate-500 text-xs truncate">{user.email}</p>
              <p className="text-slate-600 text-xs mt-0.5">
                {new Date(user.created_at).toLocaleDateString()}
              </p>
            </div>

            {/* Device status */}
            <div className="hidden sm:flex items-center">
              <div className={cn(
                'flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs',
                user.device_fingerprint
                  ? 'bg-green-500/10 text-green-500'
                  : 'bg-slate-500/10 text-slate-600'
              )}>
                <Smartphone className="w-3.5 h-3.5" />
                {user.device_fingerprint ? 'Active' : 'No device'}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-2 flex-shrink-0">
              {user.device_fingerprint && (
                <button
                  onClick={() => handleResetDevice(user.id)}
                  disabled={!!processing}
                  className="p-2 glass rounded-xl border border-white/10 text-slate-400 hover:text-white transition-colors disabled:opacity-50"
                  title={t('resetDevice')}
                >
                  {processing === user.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Smartphone className="w-4 h-4" />}
                </button>
              )}
              <button
                onClick={() => handleDeactivate(user.id, user.is_active)}
                disabled={!!processing || user.role === 'admin'}
                className={cn(
                  'p-2 glass rounded-xl border transition-colors disabled:opacity-50',
                  user.is_active
                    ? 'border-red-500/30 text-red-400 hover:bg-red-500/10'
                    : 'border-green-500/30 text-green-400 hover:bg-green-500/10'
                )}
                title={user.is_active ? 'Deactivate' : 'Activate'}
              >
                <Shield className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
