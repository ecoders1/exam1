'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import Link from 'next/link'
import { Lock, BookOpen, ChevronRight } from 'lucide-react'
import { useLanguageStore } from '@/store/languageStore'
import { Input } from '@/components/ui/Input'
import type { Department } from '@/types'
import { cn } from '@/lib/utils'

interface DepartmentsPageProps {
  departments: Department[]
  unlockedDepts: string[]
  userId: string
}

export function DepartmentsPage({ departments, unlockedDepts, userId }: DepartmentsPageProps) {
  const [search, setSearch] = useState('')
  const { language, t } = useLanguageStore()

  const filtered = departments.filter(dept => {
    const nameKey = `name_${language}` as keyof Department
    const name = dept[nameKey] as string || dept.name_en
    return name.toLowerCase().includes(search.toLowerCase())
  })

  return (
    <div className="px-4 py-6 max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">{t('allDepartments')}</h1>
        <p className="text-slate-400 text-sm mt-1">
          Select a department to start practicing
        </p>
      </div>

      {/* Search */}
      <Input
        placeholder={t('search')}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        leftIcon={<BookOpen className="w-4 h-4" />}
      />

      {/* Departments grid */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="glass-card rounded-3xl p-8 text-center">
            <BookOpen className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-slate-500">{t('noDepartments')}</p>
          </div>
        ) : (
          filtered.map((dept, i) => {
            const nameKey = `name_${language}` as keyof Department
            const descKey = `description_${language}` as keyof Department
            const name = dept[nameKey] as string || dept.name_en
            const desc = dept[descKey] as string || dept.description_en
            const isUnlocked = unlockedDepts.includes(dept.id)

            return (
              <motion.div
                key={dept.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  href={`/departments/${dept.id}`}
                  className="block glass-card rounded-3xl p-5 hover:scale-[1.01] transition-all border border-white/10 hover:border-white/20"
                >
                  <div className="flex items-center gap-4">
                    {/* Icon */}
                    <div
                      className={cn(
                        'w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0',
                        isUnlocked
                          ? 'bg-gradient-to-br from-blue-600/30 to-purple-600/20'
                          : 'bg-white/5'
                      )}
                      style={dept.color ? { background: `${dept.color}20` } : {}}
                    >
                      {dept.icon ? (
                        <span className="text-2xl">{dept.icon}</span>
                      ) : (
                        <BookOpen className="w-6 h-6 text-blue-400" />
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-white font-semibold text-base truncate">{name}</h3>
                        {isUnlocked && (
                          <span className="px-2 py-0.5 bg-green-500/20 border border-green-500/30 rounded-lg text-green-400 text-xs font-medium">
                            {t('unlocked')}
                          </span>
                        )}
                      </div>
                      {desc && (
                        <p className="text-slate-500 text-sm line-clamp-1">{desc}</p>
                      )}
                    </div>

                    {/* Arrow or Lock */}
                    <div className="flex-shrink-0">
                      {isUnlocked ? (
                        <ChevronRight className="w-5 h-5 text-slate-500" />
                      ) : (
                        <Lock className="w-5 h-5 text-slate-600" />
                      )}
                    </div>
                  </div>
                </Link>
              </motion.div>
            )
          })
        )}
      </div>
    </div>
  )
}
