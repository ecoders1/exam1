import { DepartmentsPage } from '@/components/dashboard/DepartmentsPage'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function Departments() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/sign-in')

  const [deptResult, unlockedResult] = await Promise.all([
    supabase.from('departments').select('*').eq('is_active', true).order('name_en'),
    supabase.from('unlock_requests').select('department_id').eq('user_id', user.id).eq('status', 'unlocked'),
  ])

  return (
    <DepartmentsPage
      departments={deptResult.data || []}
      unlockedDepts={(unlockedResult.data || []).map(u => u.department_id)}
      userId={user.id}
    />
  )
}
