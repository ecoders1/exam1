'use client'

import { motion } from 'framer-motion'
import { Users, BookOpen, HelpCircle, DollarSign, Clock, TrendingUp } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, LineChart, Line
} from 'recharts'
import { cn } from '@/lib/utils'

interface AdminDashboardProps {
  totalUsers: number
  totalDepts: number
  totalQuestions: number
  totalRevenue: number
  pendingPayments: number
  recentPayments: any[]
  dailyData: { date: string; payments: number; users: number }[]
}

export function AdminDashboard({
  totalUsers,
  totalDepts,
  totalQuestions,
  totalRevenue,
  pendingPayments,
  recentPayments,
  dailyData,
}: AdminDashboardProps) {
  const stats = [
    { icon: Users, label: 'Total Users', value: totalUsers, color: 'text-blue-400', bg: 'from-blue-600/20 to-blue-400/5', border: 'border-blue-500/20' },
    { icon: BookOpen, label: 'Departments', value: totalDepts, color: 'text-purple-400', bg: 'from-purple-600/20 to-purple-400/5', border: 'border-purple-500/20' },
    { icon: HelpCircle, label: 'Questions', value: totalQuestions, color: 'text-green-400', bg: 'from-green-600/20 to-green-400/5', border: 'border-green-500/20' },
    { icon: DollarSign, label: 'Revenue (ETB)', value: `${totalRevenue.toLocaleString()}`, color: 'text-orange-400', bg: 'from-orange-600/20 to-orange-400/5', border: 'border-orange-500/20' },
  ]

  const chartConfig = {
    style: {
      background: 'rgba(15,23,42,0.95)',
      border: '1px solid rgba(148,163,184,0.15)',
      borderRadius: '12px',
      color: '#e2e8f0',
      fontSize: '12px',
    },
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-white">Dashboard</h1>
        <p className="text-slate-400 text-sm mt-1">Overview of your application</p>
      </div>

      {/* Pending alert */}
      {pendingPayments > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card rounded-2xl p-4 border border-orange-500/30 bg-orange-500/5 flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5 text-orange-400" />
            <span className="text-white text-sm font-medium">
              {pendingPayments} payment{pendingPayments !== 1 ? 's' : ''} waiting for verification
            </span>
          </div>
          <a href="/admin/payments" className="text-orange-400 text-sm font-medium hover:text-orange-300">
            Review →
          </a>
        </motion.div>
      )}

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className={cn(
              'glass-card rounded-3xl p-5 bg-gradient-to-br border',
              stat.bg, stat.border
            )}
          >
            <stat.icon className={cn('w-6 h-6 mb-3', stat.color)} />
            <div className="text-2xl font-bold text-white mb-0.5">{stat.value}</div>
            <div className="text-slate-500 text-xs">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-4">
        {/* Daily users */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-card rounded-3xl p-5"
        >
          <h2 className="text-white font-bold mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-blue-400" />
            New Users (7 days)
          </h2>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={dailyData} margin={{ top: 5, right: 0, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={chartConfig.style} />
              <Bar dataKey="users" fill="rgba(59,130,246,0.7)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Daily payments */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="glass-card rounded-3xl p-5"
        >
          <h2 className="text-white font-bold mb-4 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-green-400" />
            Daily Activity
          </h2>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={dailyData} margin={{ top: 5, right: 0, left: -25, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={chartConfig.style} />
              <Line type="monotone" dataKey="payments" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Recent payments */}
      {recentPayments.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="glass-card rounded-3xl p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-white font-bold">Recent Payments</h2>
            <a href="/admin/payments" className="text-blue-400 text-sm hover:text-blue-300">View all →</a>
          </div>
          <div className="space-y-2">
            {recentPayments.map((payment, i) => (
              <div key={i} className="flex items-center justify-between py-2 border-b border-white/5 last:border-0">
                <div className="text-slate-300 text-sm">{payment.amount} ETB</div>
                <span className={cn(
                  'px-2.5 py-1 rounded-xl text-xs font-medium',
                  payment.status === 'approved' && 'bg-green-500/15 text-green-400',
                  payment.status === 'pending' && 'bg-orange-500/15 text-orange-400',
                  payment.status === 'rejected' && 'bg-red-500/15 text-red-400',
                )}>
                  {payment.status}
                </span>
              </div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  )
}
