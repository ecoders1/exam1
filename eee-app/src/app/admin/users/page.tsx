import { AdminUsersPage } from '@/components/admin/AdminUsersPage'
import { createClient } from '@/lib/supabase/server'

export default async function UsersPage() {
  const supabase = await createClient()
  const { data: users } = await supabase
    .from('users')
    .select('*')
    .order('created_at', { ascending: false })

  return <AdminUsersPage users={users || []} />
}
