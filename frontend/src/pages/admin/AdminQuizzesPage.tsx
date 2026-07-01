import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { QueryErrorState } from '@/components/layout/QueryErrorState'
import { EmptyState } from '@/components/layout/EmptyState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { useAdminQuizzes, useUpdateQuizStatus } from '@/hooks/useAdmin'
import type { AdminQuiz } from '@/services/adminService'
import { difficultyLabel } from '@/lib/i18n'
import { vi } from '@/locales/vi'

const statusLabels: Record<AdminQuiz['status'], string> = {
  DRAFT: vi.admin.statusDraft,
  PUBLISHED: vi.admin.statusPublished,
  ARCHIVED: vi.admin.statusArchived,
}

const statusVariant: Record<AdminQuiz['status'], 'secondary' | 'default' | 'outline'> = {
  DRAFT: 'secondary',
  PUBLISHED: 'default',
  ARCHIVED: 'outline',
}

export default function AdminQuizzesPage() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('')
  const { data, isLoading, isError, refetch } = useAdminQuizzes({
    search: search || undefined,
    status: status || undefined,
    limit: 20,
    sortBy: 'updatedAt',
    sortOrder: 'desc',
  })
  const updateStatus = useUpdateQuizStatus()

  const handleStatus = (id: string, newStatus: AdminQuiz['status']) => {
    updateStatus.mutate({ id, status: newStatus })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader title={vi.admin.quizzes} subtitle={vi.admin.quizzesSubtitle} />
        <Button asChild className="shrink-0">
          <Link to="/admin/quizzes/new">
            <Plus className="mr-2 h-4 w-4" />
            {vi.admin.createQuiz}
          </Link>
        </Button>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={vi.admin.quizzesSearch}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-11 pl-9"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm sm:w-auto"
        >
          <option value="">{vi.admin.allStatus}</option>
          <option value="DRAFT">{vi.admin.statusDraft}</option>
          <option value="PUBLISHED">{vi.admin.statusPublished}</option>
          <option value="ARCHIVED">{vi.admin.statusArchived}</option>
        </select>
      </div>

      {isLoading && <Skeleton className="h-64 w-full" />}
      {isError && <QueryErrorState onRetry={() => refetch()} />}
      {!isLoading && !isError && data?.data.length === 0 && (
        <EmptyState message={vi.admin.quizzesEmpty} />
      )}

      {data && data.data.length > 0 && (
        <div className="space-y-3">
          {data.data.map((quiz) => (
            <Card key={quiz.id}>
              <CardContent className="flex flex-col gap-4 p-4 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">{quiz.title}</p>
                    <Badge variant={statusVariant[quiz.status]}>{statusLabels[quiz.status]}</Badge>
                    <Badge variant="outline">
                      {quiz.isMockTest ? vi.admin.mockTest : vi.admin.practiceQuiz}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {quiz.categoryName} · {difficultyLabel(quiz.difficulty as 'EASY')} ·{' '}
                    {quiz.questionCount} {vi.admin.questions} · {quiz.attemptCount} {vi.admin.attempts}
                  </p>
                  <p className="text-xs text-muted-foreground">/{quiz.slug}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" asChild>
                    <Link to={`/admin/quizzes/${quiz.id}`}>{vi.admin.edit}</Link>
                  </Button>
                  {quiz.status !== 'PUBLISHED' && (
                    <Button
                      size="sm"
                      disabled={updateStatus.isPending}
                      onClick={() => handleStatus(quiz.id, 'PUBLISHED')}
                    >
                      {vi.admin.publish}
                    </Button>
                  )}
                  {quiz.status !== 'DRAFT' && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={updateStatus.isPending}
                      onClick={() => handleStatus(quiz.id, 'DRAFT')}
                    >
                      {vi.admin.toDraft}
                    </Button>
                  )}
                  {quiz.status !== 'ARCHIVED' && (
                    <Button
                      size="sm"
                      variant="secondary"
                      disabled={updateStatus.isPending}
                      onClick={() => handleStatus(quiz.id, 'ARCHIVED')}
                    >
                      {vi.admin.archive}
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
