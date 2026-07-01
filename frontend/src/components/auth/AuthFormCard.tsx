import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export function authFormCardClass(className?: string) {
  return cn('border-border/60 shadow-lg shadow-primary/5', className)
}

export function AuthAlert({
  children,
  variant = 'error',
}: {
  children: ReactNode
  variant?: 'error' | 'success' | 'info'
}) {
  return (
    <div
      className={cn(
        'rounded-lg border px-3 py-2.5 text-sm',
        variant === 'error'
          ? 'border-destructive/20 bg-destructive/10 text-destructive'
          : variant === 'success'
            ? 'border-primary/20 bg-primary/10 text-primary'
            : 'border-amber-500/25 bg-amber-500/10 text-amber-800 dark:text-amber-200',
      )}
    >
      {children}
    </div>
  )
}
