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
import {
  useAdminQuestions,
  useAdminCategoryOptions,
  useDeleteQuestion,
  useUpdateQuestion,
} from '@/hooks/useAdmin'
import { MathContent } from '@/components/math/MathContent'
import { difficultyLabel } from '@/lib/i18n'
import { vi } from '@/locales/vi'

export default function AdminQuestionsPage() {
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [status, setStatus] = useState('')

  const { data: categories } = useAdminCategoryOptions()
  const { data, isLoading, isError, refetch } = useAdminQuestions({
    search: search || undefined,
    categoryId: categoryId || undefined,
    status: status || undefined,
    limit: 20,
    sortBy: 'updatedAt',
    sortOrder: 'desc',
  })
  const deleteQuestion = useDeleteQuestion()
  const updateQuestion = useUpdateQuestion()

  const handleDelete = (id: string) => {
    if (window.confirm(vi.admin.confirmDelete)) {
      deleteQuestion.mutate(id)
    }
  }

  const toggleStatus = (id: string, current: 'DRAFT' | 'PUBLISHED') => {
    updateQuestion.mutate({
      id,
      status: current === 'DRAFT' ? 'PUBLISHED' : 'DRAFT',
    })
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <PageHeader title={vi.admin.questionsPage} subtitle={vi.admin.questionsSubtitle} />
        <Button asChild className="shrink-0">
          <Link to="/admin/questions/new">
            <Plus className="mr-2 h-4 w-4" />
            {vi.admin.addQuestion}
          </Link>
        </Button>
      </div>

      <div className="flex flex-col gap-4 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={vi.admin.questionsSearch}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-11 pl-9"
          />
        </div>
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="h-11 rounded-md border border-input bg-background px-3 text-sm sm:w-48"
        >
          <option value="">{vi.admin.allCategories}</option>
          {categories?.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="h-11 rounded-md border border-input bg-background px-3 text-sm sm:w-40"
        >
          <option value="">{vi.admin.allStatus}</option>
          <option value="DRAFT">{vi.admin.statusQuestionDraft}</option>
          <option value="PUBLISHED">{vi.admin.statusQuestionPublished}</option>
        </select>
      </div>

      {isLoading && <Skeleton className="h-64 w-full" />}
      {isError && <QueryErrorState onRetry={() => refetch()} />}
      {!isLoading && !isError && data?.data.length === 0 && (
        <EmptyState message={vi.admin.questionsEmpty} />
      )}

      {data && data.data.length > 0 && (
        <div className="space-y-3">
          {data.data.map((q) => (
            <Card key={q.id}>
              <CardContent className="flex flex-col gap-4 p-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={q.status === 'PUBLISHED' ? 'default' : 'secondary'}>
                      {q.status === 'PUBLISHED'
                        ? vi.admin.statusQuestionPublished
                        : vi.admin.statusQuestionDraft}
                    </Badge>
                    <Badge variant="outline">{difficultyLabel(q.difficulty as 'EASY')}</Badge>
                    <span className="text-xs text-muted-foreground">{q.categoryName}</span>
                  </div>
                  <MathContent content={q.content} className="text-sm line-clamp-2 block" />
                  <p className="text-xs text-muted-foreground">
                    {q.answerCount} đáp án · {q.quizCount} quiz
                    {q.knowledgeArea ? ` · ${q.knowledgeArea}` : ''}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" asChild>
                    <Link to={`/admin/questions/${q.id}/edit`}>{vi.admin.edit}</Link>
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    disabled={updateQuestion.isPending}
                    onClick={() => toggleStatus(q.id, q.status)}
                  >
                    {q.status === 'DRAFT' ? vi.admin.publishQuestion : vi.admin.toQuestionDraft}
                  </Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    disabled={deleteQuestion.isPending}
                    onClick={() => handleDelete(q.id)}
                  >
                    {vi.admin.delete}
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
