'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Plus, Pencil, Trash2, BookOpen, X } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { createClient } from '@/lib/supabase/client'
import { Input } from '@/components/ui/Input'
import { Button } from '@/components/ui/Button'
import type { Department } from '@/types'
import toast from 'react-hot-toast'

const deptSchema = z.object({
  name_en: z.string().min(2, 'English name required'),
  name_om: z.string().min(2, 'Oromo name required'),
  name_am: z.string().min(2, 'Amharic name required'),
  description_en: z.string().optional(),
  icon: z.string().optional(),
  color: z.string().optional(),
})

type DeptForm = z.infer<typeof deptSchema>

interface AdminDepartmentsPageProps {
  departments: Department[]
}

export function AdminDepartmentsPage({ departments: initialDepts }: AdminDepartmentsPageProps) {
  const [departments, setDepartments] = useState(initialDepts)
  const [showForm, setShowForm] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const supabase = createClient()

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm<DeptForm>({
    resolver: zodResolver(deptSchema),
  })

  const openAdd = () => {
    reset()
    setEditingId(null)
    setShowForm(true)
  }

  const openEdit = (dept: Department) => {
    setValue('name_en', dept.name_en)
    setValue('name_om', dept.name_om)
    setValue('name_am', dept.name_am)
    setValue('description_en', dept.description_en || '')
    setValue('icon', dept.icon || '')
    setValue('color', dept.color || '')
    setEditingId(dept.id)
    setShowForm(true)
  }

  const onSubmit = async (data: DeptForm) => {
    setLoading(true)
    try {
      if (editingId) {
        const { data: updated, error } = await supabase
          .from('departments')
          .update(data)
          .eq('id', editingId)
          .select()
          .single()

        if (error) throw error
        setDepartments(prev => prev.map(d => d.id === editingId ? updated : d))
        toast.success('Department updated!')
      } else {
        const { data: created, error } = await supabase
          .from('departments')
          .insert({ ...data, is_active: true })
          .select()
          .single()

        if (error) throw error
        setDepartments(prev => [...prev, created])
        toast.success('Department created!')
      }

      setShowForm(false)
      reset()
      setEditingId(null)
    } catch {
      toast.error('Failed to save department')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (deptId: string) => {
    if (!confirm('Delete this department? All associated questions will also be deleted.')) return

    try {
      await supabase.from('departments').delete().eq('id', deptId)
      setDepartments(prev => prev.filter(d => d.id !== deptId))
      toast.success('Department deleted')
    } catch {
      toast.error('Failed to delete department')
    }
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Departments</h1>
          <p className="text-slate-400 text-sm mt-1">{departments.length} departments</p>
        </div>
        <Button onClick={openAdd} size="sm">
          <Plus className="w-4 h-4" />
          Add Department
        </Button>
      </div>

      {/* Department form modal */}
      <AnimatePresence>
        {showForm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowForm(false)}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="relative w-full max-w-lg glass-card rounded-3xl p-6 max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={() => setShowForm(false)}
                className="absolute top-4 right-4 p-2 rounded-xl hover:bg-white/10 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>

              <h2 className="text-xl font-bold text-white mb-6">
                {editingId ? 'Edit Department' : 'Add Department'}
              </h2>

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                <Input label="Name (English)" error={errors.name_en?.message} {...register('name_en')} />
                <Input label="Name (Afaan Oromo)" error={errors.name_om?.message} {...register('name_om')} />
                <Input label="Name (Amharic)" error={errors.name_am?.message} {...register('name_am')} />
                <Input label="Description (English)" {...register('description_en')} />
                <Input label="Icon (Emoji)" placeholder="📚" {...register('icon')} />
                <Input label="Color (Hex)" placeholder="#3b82f6" {...register('color')} />

                <div className="flex gap-3 pt-2">
                  <Button type="submit" loading={loading} fullWidth>
                    {editingId ? 'Save Changes' : 'Create Department'}
                  </Button>
                  <Button variant="ghost" onClick={() => setShowForm(false)} type="button">
                    Cancel
                  </Button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Departments list */}
      <div className="space-y-2">
        {departments.map((dept, i) => (
          <motion.div
            key={dept.id}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            className="glass-card rounded-2xl p-4 flex items-center gap-4"
          >
            <div
              className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: dept.color ? `${dept.color}20` : undefined }}
            >
              {dept.icon ? (
                <span className="text-2xl">{dept.icon}</span>
              ) : (
                <BookOpen className="w-5 h-5 text-blue-400" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="text-white font-medium text-sm">{dept.name_en}</div>
              <div className="text-slate-500 text-xs mt-0.5">{dept.name_om} / {dept.name_am}</div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => openEdit(dept)}
                className="p-2 glass rounded-xl border border-white/10 text-slate-400 hover:text-white transition-colors"
              >
                <Pencil className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDelete(dept.id)}
                className="p-2 glass rounded-xl border border-red-500/20 text-red-400 hover:text-red-300 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
