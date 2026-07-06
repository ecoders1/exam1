import { AdminExamUpload } from '@/components/admin/AdminExamUpload'
import { createClient } from '@/lib/supabase/server'

export default async function ExamsPage() {
  const supabase = await createClient()
  const { data: departments } = await supabase
    .from('departments')
    .select('id, name_en')
    .eq('is_active', true)
    .order('name_en')

  return <AdminExamUpload departments={departments || []} />
}
