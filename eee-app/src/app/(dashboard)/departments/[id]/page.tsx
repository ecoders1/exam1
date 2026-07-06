import { DepartmentDetail } from '@/components/dashboard/DepartmentDetail'
import { createClient } from '@/lib/supabase/server'
import { redirect, notFound } from 'next/navigation'

interface PageProps {
  params: Promise<{ id: string }>
}

export default async function DepartmentPage({ params }: PageProps) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/sign-in')

  const [deptResult, yearsResult, unlockResult, settingsResult] = await Promise.all([
    supabase.from('departments').select('*').eq('id', id).single(),
    supabase.from('exam_years').select('*').eq('department_id', id).order('year'),
    supabase
      .from('unlock_requests')
      .select('*')
      .eq('user_id', user.id)
      .eq('department_id', id)
      .single(),
    supabase
      .from('app_settings')
      .select('*')
      .in('key', ['price_per_department', 'free_years', 'free_questions_count']),
  ])

  if (!deptResult.data) notFound()

  const settings: Record<string, any> = {}
  settingsResult.data?.forEach(s => {
    settings[s.key] = s.value
  })

  return (
    <DepartmentDetail
      department={deptResult.data}
      examYears={yearsResult.data || []}
      unlockStatus={unlockResult.data?.status || 'locked'}
      userId={user.id}
      pricePerDept={Number(settings.price_per_department) || 200}
      freeYears={settings.free_years || [2015]}
      freeQuestionsCount={Number(settings.free_questions_count) || 20}
    />
  )
}
