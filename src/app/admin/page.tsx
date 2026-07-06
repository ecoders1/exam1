import { AdminDashboard } from '@/components/admin/AdminDashboard'
import { createClient } from '@/lib/supabase/server'

export default async function AdminPage() {
  const supabase = await createClient()

  const [usersResult, deptsResult, questionsResult, paymentsResult] = await Promise.all([
    supabase.from('users').select('id, created_at').order('created_at', { ascending: false }),
    supabase.from('departments').select('id').eq('is_active', true),
    supabase.from('questions').select('id'),
    supabase.from('payments').select('amount, status, created_at').order('created_at', { ascending: false }),
  ])

  const payments = paymentsResult.data || []
  const approvedPayments = payments.filter(p => p.status === 'approved')
  const totalRevenue = approvedPayments.reduce((sum, p) => sum + Number(p.amount), 0)

  // Daily activity (last 7 days)
  const now = new Date()
  const dailyData = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(now)
    date.setDate(date.getDate() - (6 - i))
    const dateStr = date.toISOString().split('T')[0]
    const dayPayments = payments.filter(p => p.created_at.startsWith(dateStr))
    const dayUsers = (usersResult.data || []).filter(u => u.created_at.startsWith(dateStr))
    return {
      date: date.toLocaleDateString('en', { month: 'short', day: 'numeric' }),
      payments: dayPayments.length,
      users: dayUsers.length,
    }
  })

  return (
    <AdminDashboard
      totalUsers={usersResult.data?.length || 0}
      totalDepts={deptsResult.data?.length || 0}
      totalQuestions={questionsResult.data?.length || 0}
      totalRevenue={totalRevenue}
      pendingPayments={payments.filter(p => p.status === 'pending').length}
      recentPayments={payments.slice(0, 5)}
      dailyData={dailyData}
    />
  )
}
