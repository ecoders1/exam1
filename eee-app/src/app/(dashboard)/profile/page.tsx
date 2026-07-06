import { ProfilePage } from '@/components/dashboard/ProfilePage'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function Profile() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/sign-in')

  const [userResult, attemptsResult] = await Promise.all([
    supabase.from('users').select('*').eq('id', user.id).single(),
    supabase
      .from('exam_attempts')
      .select('*')
      .eq('user_id', user.id)
      .order('started_at', { ascending: false })
      .limit(10),
  ])

  return (
    <ProfilePage
      user={userResult.data}
      attempts={attemptsResult.data || []}
    />
  )
}
