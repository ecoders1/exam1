import type { ReactNode } from 'react'

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen gradient-bg relative overflow-hidden">
      {/* Background decoration */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-10%] right-[-5%] w-72 h-72 bg-blue-600/8 rounded-full blur-3xl" />
        <div className="absolute bottom-[-5%] left-[-5%] w-64 h-64 bg-purple-600/8 rounded-full blur-3xl" />
      </div>
      <div className="relative z-10">
        {children}
      </div>
    </div>
  )
}
