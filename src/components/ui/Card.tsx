import { type HTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  gradient?: boolean
  hover?: boolean
}

export function Card({ className, gradient, hover, children, ...props }: CardProps) {
  return (
    <div
      className={cn(
        'glass-card rounded-3xl',
        gradient && 'gradient-card',
        hover && 'hover:scale-[1.02] hover:shadow-2xl cursor-pointer transition-all duration-200',
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
}

export function CardHeader({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('px-6 pt-6 pb-4', className)} {...props}>
      {children}
    </div>
  )
}

export function CardBody({ className, children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn('px-6 pb-6', className)} {...props}>
      {children}
    </div>
  )
}
