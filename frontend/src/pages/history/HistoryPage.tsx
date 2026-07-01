import { Link } from 'react-router-dom'
import { Clock, Trophy } from 'lucide-react'
import { QueryErrorState } from '@/components/layout/QueryErrorState'
import { PageHeader } from '@/components/layout/PageHeader'
import { EmptyState } from '@/components/layout/EmptyState'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useAttemptHistory } from '@/hooks/useDemo'
import { vi } from '@/locales/vi'

export default function HistoryPage() {
  const { data, isLoading, isError, refetch } = useAttemptHistory({ limit: 20 })

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    return `${m} phút`
  }

  return (
    <div className="space-y-6">
      <PageHeader title={vi.history.title} subtitle={vi.history.subtitle} />
      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-20" />)}
        </div>
      )}
      {isError && <QueryErrorState message={vi.errors.loadData} onRetry={() => refetch()} />}
      {!isLoading && !isError && data?.data.length === 0 && <EmptyState message={vi.history.empty} />}
      {data && data.data.length > 0 && (
        <div className="space-y-3">
          {data.data.map((item) => (
            <Card key={item.id}>
              <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{item.quizTitle}</p>
                    {item.isMockTest && (
                      <span className="rounded bg-orange-100 px-2 py-0.5 text-xs text-orange-800">Đề thi thử</span>
                    )}
                  </div>
                  <div className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                    <span>{new Date(item.completedAt).toLocaleDateString('vi-VN')}</span>
                    <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{formatTime(item.timeSpent)}</span>
                    <span>{Math.round(item.accuracy)}% chính xác</span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 sm:shrink-0 sm:gap-3">
                  <div className="flex items-center gap-1 font-bold text-primary">
                    <Trophy className="h-4 w-4" />
                    {item.scaledScore}
                  </div>
                  <Button variant="outline" size="sm" className="h-10 flex-1 sm:flex-none" asChild>
                    <Link to={`/results/${item.id}`}>{vi.history.review}</Link>
                  </Button>
                  <Button size="sm" className="h-10 flex-1 sm:flex-none" asChild>
                    <Link to={`/quiz/${item.quizSlug}`}>{vi.history.retry}</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
