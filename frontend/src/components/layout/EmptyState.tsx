import type { ReactNode } from 'react'
import type { LucideIcon } from 'lucide-react'
import { Inbox } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'

interface EmptyStateProps {
  message: string
  action?: ReactNode
  icon?: LucideIcon
}

export function EmptyState({ message, action, icon: Icon = Inbox }: EmptyStateProps) {
  return (
    <Card className="border-dashed border-border/80 bg-muted/20 shadow-none">
      <CardContent className="flex flex-col items-center gap-4 py-14 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-muted">
          <Icon className="h-7 w-7 text-muted-foreground" />
        </div>
        <p className="max-w-sm text-sm text-muted-foreground">{message}</p>
        {action}
      </CardContent>
    </Card>
  )
}
