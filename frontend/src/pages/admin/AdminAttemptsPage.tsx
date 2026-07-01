import { useState } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'
import { QueryErrorState } from '@/components/layout/QueryErrorState'
import { EmptyState } from '@/components/layout/EmptyState'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useAdminAttempts } from '@/hooks/useAdmin'
import { vi } from '@/locales/vi'

const statusLabel: Record<string, string> = {
  IN_PROGRESS: vi.admin.inProgress,
  COMPLETED: vi.admin.completed,
  ABANDONED: vi.admin.abandoned,
}

export default function AdminAttemptsPage() {
  const [status, setStatus] = useState('')
  const { data, isLoading, isError, refetch } = useAdminAttempts({
    status: status || undefined,
    limit: 30,
    sortBy: 'startedAt',
    sortOrder: 'desc',
  })

  return (
    <div className="space-y-6">
      <PageHeader title={vi.admin.attemptsPage} subtitle={vi.admin.attemptsSubtitle} />

      <select
        value={status}
        onChange={(e) => setStatus(e.target.value)}
        className="h-11 rounded-md border border-input bg-background px-3 text-sm sm:w-48"
      >
        <option value="">{vi.admin.allStatus}</option>
        <option value="IN_PROGRESS">{vi.admin.inProgress}</option>
        <option value="COMPLETED">{vi.admin.completed}</option>
        <option value="ABANDONED">{vi.admin.abandoned}</option>
      </select>

      {isLoading && <Skeleton className="h-64 w-full" />}
      {isError && <QueryErrorState onRetry={() => refetch()} />}
      {!isLoading && !isError && data?.data.length === 0 && (
        <EmptyState message={vi.admin.attemptsEmpty} />
      )}

      {data && data.data.length > 0 && (
        <div className="space-y-3">
          {data.data.map((attempt) => (
            <Card key={attempt.id}>
              <CardContent className="space-y-2 p-4">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-semibold">{attempt.quiz.title}</p>
                  <Badge variant="outline">{statusLabel[attempt.status] ?? attempt.status}</Badge>
                  {attempt.quiz.isMockTest && (
                    <Badge variant="secondary">{vi.admin.mockTest}</Badge>
                  )}
                </div>
                <p className="text-sm text-muted-foreground">
                  {vi.admin.student}: {attempt.user.name} ({attempt.user.email})
                </p>
                <p className="text-xs text-muted-foreground">
                  {vi.admin.startedAt}:{' '}
                  {new Date(attempt.startedAt).toLocaleString('vi-VN')}
                  {attempt.completedAt &&
                    ` · Hoàn thành: ${new Date(attempt.completedAt).toLocaleString('vi-VN')}`}
                </p>
                {attempt.result && (
                  <p className="text-sm">
                    {vi.admin.score}: {attempt.result.rawScore}
                    {attempt.result.scaledScore != null && ` (${attempt.result.scaledScore})`} ·{' '}
                    {vi.admin.accuracy}: {Math.round(attempt.result.accuracy * 100)}%
                  </p>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
