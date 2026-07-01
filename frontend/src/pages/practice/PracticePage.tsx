import { useState } from 'react'
import { Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { PageHeader } from '@/components/layout/PageHeader'
import { QueryErrorState } from '@/components/layout/QueryErrorState'
import { EmptyState } from '@/components/layout/EmptyState'
import { QuizCard } from '@/components/quiz/QuizCard'
import { useQuizzes } from '@/hooks/useQuizzes'
import { vi } from '@/locales/vi'
import type { Difficulty } from '@/services/categoryService'

export default function PracticePage() {
  const [search, setSearch] = useState('')
  const [difficulty, setDifficulty] = useState<Difficulty | ''>('')

  const { data, isLoading, isError, refetch } = useQuizzes({
    isMockTest: false,
    search: search || undefined,
    difficulty: difficulty || undefined,
    limit: 20,
  })

  return (
    <div className="space-y-6">
      <PageHeader title={vi.practice.title} subtitle={vi.practice.subtitle} />
      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap">
        <div className="relative min-w-0 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={vi.practice.search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-11 pl-9"
          />
        </div>
        <select
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value as Difficulty | '')}
          className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm sm:h-9 sm:w-auto"
        >
          <option value="">{vi.difficulty.all}</option>
          <option value="EASY">{vi.difficulty.EASY}</option>
          <option value="MEDIUM">{vi.difficulty.MEDIUM}</option>
          <option value="HARD">{vi.difficulty.HARD}</option>
          <option value="EXPERT">{vi.difficulty.EXPERT}</option>
        </select>
      </div>
      {isLoading && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-52 w-full rounded-xl" />
          ))}
        </div>
      )}
      {isError && <QueryErrorState message={vi.errors.loadQuizzes} onRetry={() => refetch()} />}
      {data && data.data.length === 0 && <EmptyState message={vi.practice.empty} />}
      {data && data.data.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.data.map((quiz) => (
            <QuizCard key={quiz.id} quiz={quiz} />
          ))}
        </div>
      )}
    </div>
  )
}
