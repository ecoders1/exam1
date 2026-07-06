import { AdminPaymentsPage } from '@/components/admin/AdminPaymentsPage'
import { createClient } from '@/lib/supabase/server'

export default async function Payments() {
  const supabase = await createClient()

  const { data: payments } = await supabase
    .from('payments')
    .select(`
      *,
      users (id, full_name, email),
      departments (id, name_en)
    `)
    .order('created_at', { ascending: false })

  return <AdminPaymentsPage payments={payments || []} />
}
