import type { ReactNode } from 'react'
import { BottomNav } from '@/components/layout/BottomNav'
import { TopBar } from '@/components/layout/TopBar'

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen gradient-bg relative">
      <TopBar />
      <main className="pt-16 pb-24 min-h-screen">
        {children}
      </main>
      <BottomNav />
    </div>
  )
}
