import { AdminDepartmentsPage } from '@/components/admin/AdminDepartmentsPage'
import { createClient } from '@/lib/supabase/server'

export default async function DepartmentsAdmin() {
  const supabase = await createClient()
  const { data: departments } = await supabase
    .from('departments')
    .select('*')
    .order('name_en')

  return <AdminDepartmentsPage departments={departments || []} />
}
