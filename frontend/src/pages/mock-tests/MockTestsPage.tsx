import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@/components/layout/PageHeader'
import { QueryErrorState } from '@/components/layout/QueryErrorState'
import { EmptyState } from '@/components/layout/EmptyState'
import { QuizCard } from '@/components/quiz/QuizCard'
import { useQuizzes } from '@/hooks/useQuizzes'
import { vi } from '@/locales/vi'

export default function MockTestsPage() {
  const { data, isLoading, isError, refetch } = useQuizzes({ isMockTest: true, limit: 20 })

  return (
    <div className="space-y-6">
      <PageHeader title={vi.mockTests.title} subtitle={vi.mockTests.subtitle} />
      {isLoading && (
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-52 w-full rounded-xl" />
          ))}
        </div>
      )}
      {isError && <QueryErrorState message={vi.errors.loadQuizzes} onRetry={() => refetch()} />}
      {data && data.data.length === 0 && <EmptyState message={vi.mockTests.empty} />}
      {data && data.data.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2">
          {data.data.map((quiz) => (
            <QuizCard key={quiz.id} quiz={quiz} />
          ))}
        </div>
      )}
    </div>
  )
}
