import { Link } from 'react-router-dom'
import { Bell, CheckCheck } from 'lucide-react'
import { QueryErrorState } from '@/components/layout/QueryErrorState'
import { PageHeader } from '@/components/layout/PageHeader'
import { EmptyState } from '@/components/layout/EmptyState'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useNotifications } from '@/hooks/useDemo'
import { notificationService } from '@/services/demoService'
import { useQueryClient } from '@tanstack/react-query'
import { cn } from '@/lib/utils'
import { vi } from '@/locales/vi'

export default function NotificationsPage() {
  const { data, isLoading, isError, refetch } = useNotifications()
  const qc = useQueryClient()

  const markAllRead = async () => {
    await notificationService.markAllRead()
    qc.invalidateQueries({ queryKey: ['notifications'] })
    qc.invalidateQueries({ queryKey: ['notifications-unread'] })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader title={vi.notifications.title} subtitle={vi.notifications.subtitle} />
        {data && data.length > 0 && (
          <Button variant="outline" size="sm" className="h-10 w-full shrink-0 sm:w-auto" onClick={markAllRead}>
            <CheckCheck className="h-4 w-4" />
            {vi.notifications.markAllRead}
          </Button>
        )}
      </div>
      {isLoading && <Skeleton className="h-48 w-full" />}
      {isError && <QueryErrorState message={vi.errors.loadData} onRetry={() => refetch()} />}
      {!isLoading && !isError && (!data || data.length === 0) && <EmptyState message={vi.notifications.empty} />}
      {data && data.length > 0 && (
        <div className="space-y-3">
          {data.map((n: { id: string; title: string; message: string; type: string; isRead: boolean; link: string | null; createdAt: string }) => (
            <Card key={n.id} className={cn(!n.isRead && 'border-primary/30 bg-primary/5')}>
              <CardContent className="flex items-start gap-4 p-4">
                <Bell className={cn('mt-0.5 h-5 w-5 shrink-0', !n.isRead ? 'text-primary' : 'text-muted-foreground')} />
                <div className="flex-1">
                  <p className="font-medium">{n.title}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{n.message}</p>
                  <p className="mt-2 text-xs text-muted-foreground">
                    {new Date(n.createdAt).toLocaleString('vi-VN')}
                  </p>
                  {n.link && (
                    <Button variant="link" className="mt-1 h-auto p-0" asChild>
                      <Link to={n.link}>Xem chi tiết →</Link>
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
