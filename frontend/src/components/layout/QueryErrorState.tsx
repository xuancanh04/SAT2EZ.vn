import { AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { vi } from '@/locales/vi'

interface QueryErrorStateProps {
  message?: string
  onRetry?: () => void
}

export function QueryErrorState({ message, onRetry }: QueryErrorStateProps) {
  return (
    <Card className="border-destructive/20 bg-destructive/5 shadow-none">
      <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
          <AlertCircle className="h-6 w-6 text-destructive" />
        </div>
        <p className="max-w-md text-sm text-muted-foreground">{message ?? vi.errors.loadData}</p>
        {onRetry && (
          <Button variant="outline" onClick={onRetry}>
            {vi.common.retry}
          </Button>
        )}
      </CardContent>
    </Card>
  )
}
