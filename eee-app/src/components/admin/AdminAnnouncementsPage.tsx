'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, Bell, X, Eye, EyeOff } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import type { Announcement } from '@/types'
import toast from 'react-hot-toast'

const schema = z.object({
  title_en: z.string().min(2),
  title_om: z.string().min(2),
  title_am: z.string().min(2),
  content_en: z.string().min(5),
  content_om: z.string().min(5),
  content_am: z.string().min(5),
})

type FormData = z.infer<typeof schema>

interface AdminAnnouncementsPageProps {
  announcements: Announcement[]
}

export function AdminAnnouncementsPage({ announcements: initial }: AdminAnnouncementsPageProps) {
  const [announcements, setAnnouncements] = useState(initial)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const openAdd = () => {
    reset()
    setEditingId(null)
    setShowForm(true)
  }

  const openEdit = (a: Announcement) => {
    setValue('title_en', a.title_en)
    setValue('title_om', a.title_om)
    setValue('title_am', a.title_am)
    setValue('content_en', a.content_en)
    setValue('content_om', a.content_om)
    setValue('content_am', a.content_am)
    setEditingId(a.id)
    setShowForm(true)
  }

  const onSubmit = async (data: FormData) => {
    setLoading(true)
    try {
      if (editingId) {
        const { data: updated, error } = await supabase
          .from('announcements').update(data).eq('id', editingId).select().single()
        if (error) throw error
        setAnnouncements(prev => prev.map(a => a.id === editingId ? updated : a))
        toast.success('Announcement updated!')
      } else {
        const { data: created, error } = await supabase
          .from('announcements').insert({ ...data, is_active: true }).select().single()
        if (error) throw error
        setAnnouncements(prev => [created, ...prev])
        toast.success('Announcement created!')
      }
      setShowForm(false)
      reset()
      setEditingId(null)
    } catch {
      toast.error('Failed to save')
    } finally {
      setLoading(false)
    }
  }

  const handleToggle = async (id: string, isActive: boolean) => {
    await supabase.from('announcements').update({ is_active: !isActive }).eq('id', id)
    setAnnouncements(prev => prev.map(a => a.id === id ? { ...a, is_active: !isActive } : a))
    toast.success(`Announcement ${!isActive ? 'published' : 'unpublished'}`)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this announcement?')) return
    await supabase.from('announcements').delete().eq('id', id)
    setAnnouncements(prev => prev.filter(a => a.id !== id))
    toast.success('Deleted')
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Announcements</h1>
          <p className="text-slate-400 text-sm mt-1">{announcements.length} announcements</p>
        </div>
        <Button onClick={openAdd} size="sm">
          <Plus className="w-4 h-4" />
          New Announcement
        </Button>
      </div>

      {/* Form modal */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowForm(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg glass-card rounded-3xl p-6 max-h-[90vh] overflow-y-auto"
            >
              <button onClick={() => setShowForm(false)} className="absolute top-4 right-4 p-2 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
              <h2 className="text-xl font-bold text-white mb-6">{editingId ? 'Edit' : 'New'} Announcement</h2>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <Input label="Title (English)" error={errors.title_en?.message} {...register('title_en')} />
                <Input label="Title (Oromo)" error={errors.title_om?.message} {...register('title_om')} />
                <Input label="Title (Amharic)" error={errors.title_am?.message} {...register('title_am')} />
                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-2">Content (English)</label>
                  <textarea {...register('content_en')} className="w-full glass-card rounded-2xl px-4 py-3 text-white bg-white/5 border border-white/10 focus:border-blue-500/50 outline-none text-sm resize-none h-24" />
                  {errors.content_en && <p className="text-xs text-red-400 mt-1">{errors.content_en.message}</p>}
                </div>
                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-2">Content (Oromo)</label>
                  <textarea {...register('content_om')} className="w-full glass-card rounded-2xl px-4 py-3 text-white bg-white/5 border border-white/10 focus:border-blue-500/50 outline-none text-sm resize-none h-24" />
                </div>
                <div>
                  <label className="block text-slate-300 text-sm font-medium mb-2">Content (Amharic)</label>
                  <textarea {...register('content_am')} className="w-full glass-card rounded-2xl px-4 py-3 text-white bg-white/5 border border-white/10 focus:border-blue-500/50 outline-none text-sm resize-none h-24" />
                </div>
                <div className="flex gap-3 pt-2">
                  <Button type="submit" loading={loading} fullWidth>{editingId ? 'Save' : 'Publish'}</Button>
                  <Button variant="ghost" onClick={() => setShowForm(false)} type="button">Cancel</Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* List */}
      <div className="space-y-2">
        {announcements.map((a, i) => (
          <motion.div
            key={a.id}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="glass-card rounded-2xl p-4 flex items-start gap-4"
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${a.is_active ? 'bg-blue-500/20' : 'bg-slate-500/20'}`}>
              <Bell className={`w-4.5 h-4.5 ${a.is_active ? 'text-blue-400' : 'text-slate-500'}`} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-white font-medium text-sm">{a.title_en}</div>
              <p className="text-slate-500 text-xs mt-0.5 line-clamp-1">{a.content_en}</p>
              <p className="text-slate-600 text-xs mt-1">{new Date(a.created_at).toLocaleDateString()}</p>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <button onClick={() => handleToggle(a.id, a.is_active)} className="p-2 glass rounded-xl border border-white/10 text-slate-400 hover:text-white transition-colors">
                {a.is_active ? <Eye className="w-4 h-4 text-green-400" /> : <EyeOff className="w-4 h-4" />}
              </button>
              <button onClick={() => openEdit(a)} className="p-2 glass rounded-xl border border-white/10 text-slate-400 hover:text-white transition-colors">
                <Pencil className="w-4 h-4" />
              </button>
              <button onClick={() => handleDelete(a.id)} className="p-2 glass rounded-xl border border-red-500/20 text-red-400 hover:text-red-300 transition-colors">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
