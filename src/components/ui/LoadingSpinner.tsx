import { cn } from '@/lib/utils'

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg'
  className?: string
  text?: string
}

export function LoadingSpinner({ size = 'md', className, text }: LoadingSpinnerProps) {
  const sizes = {
    sm: 'w-6 h-6 border-2',
    md: 'w-10 h-10 border-2',
    lg: 'w-16 h-16 border-3',
  }

  return (
    <div className={cn('flex flex-col items-center justify-center gap-3', className)}>
      <div
        className={cn(
          'rounded-full border-blue-400 border-t-transparent animate-spin',
          sizes[size]
        )}
      />
      {text && <p className="text-slate-400 text-sm">{text}</p>}
    </div>
  )
}

export function PageLoader({ text }: { text?: string }) {
  return (
    <div className="fixed inset-0 gradient-bg flex items-center justify-center z-50">
      <LoadingSpinner size="lg" text={text || 'Loading...'} />
    </div>
  )
}

export function SkeletonCard() {
  return (
    <div className="glass-card rounded-3xl p-6 animate-pulse">
      <div className="h-4 bg-white/10 rounded-xl w-3/4 mb-3" />
      <div className="h-3 bg-white/8 rounded-xl w-1/2 mb-4" />
      <div className="h-20 bg-white/5 rounded-2xl" />
    </div>
  )
}
