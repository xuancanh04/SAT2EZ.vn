import { Link, useParams } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { QueryErrorState } from '@/components/layout/QueryErrorState'
import { PageHeader } from '@/components/layout/PageHeader'
import { EmptyState } from '@/components/layout/EmptyState'
import { QuizCard } from '@/components/quiz/QuizCard'
import { useCategory } from '@/hooks/useCategories'
import { vi } from '@/locales/vi'

export default function CategoryDetailPage() {
  const { slug = '' } = useParams()
  const { data, isLoading, isError, refetch } = useCategory(slug)

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48 w-full" />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="space-y-6">
        <QueryErrorState message={vi.errors.loadData} onRetry={() => refetch()} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link to="/categories">
          <ArrowLeft className="h-4 w-4" />
          {vi.categories.back}
        </Link>
      </Button>
      <PageHeader title={data.name} subtitle={data.description ?? undefined} />
      <div>
        <h2 className="mb-4 text-lg font-semibold">{vi.categories.quizzesInCategory}</h2>
        {data.quizzes.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {data.quizzes.map((quiz) => (
              <QuizCard
                key={quiz.id}
                quiz={{
                  ...quiz,
                  description: null,
                  timeLimit: null,
                  category: { id: data.id, name: data.name, slug: data.slug },
                }}
              />
            ))}
          </div>
        ) : (
          <EmptyState message={vi.categories.noQuizzes} />
        )}
      </div>
    </div>
  )
}
