import { AdminAnnouncementsPage } from '@/components/admin/AdminAnnouncementsPage'
import { createClient } from '@/lib/supabase/server'

export default async function AnnouncementsAdmin() {
  const supabase = await createClient()
  const { data: announcements } = await supabase
    .from('announcements')
    .select('*')
    .order('created_at', { ascending: false })

  return <AdminAnnouncementsPage announcements={announcements || []} />
}
