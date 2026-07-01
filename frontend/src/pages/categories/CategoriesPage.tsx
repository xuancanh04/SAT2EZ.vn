import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Search, Clock, BookOpen, Target } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { QueryErrorState } from '@/components/layout/QueryErrorState'
import { PageHeader } from '@/components/layout/PageHeader'
import { useCategories } from '@/hooks/useCategories'
import { difficultyLabel } from '@/lib/i18n'
import { vi } from '@/locales/vi'
import type { Difficulty } from '@/services/categoryService'

const difficultyVariant: Record<Difficulty, 'success' | 'warning' | 'destructive'> = {
  EASY: 'success',
  MEDIUM: 'warning',
  HARD: 'warning',
  EXPERT: 'destructive',
}

const sortOptions = [
  { value: 'sortOrder', label: vi.sort.default },
  { value: 'name', label: vi.sort.name },
  { value: 'difficulty', label: vi.sort.difficulty },
  { value: 'questionCount', label: vi.sort.questions },
] as const

export default function CategoriesPage() {
  const [search, setSearch] = useState('')
  const [difficulty, setDifficulty] = useState<Difficulty | ''>('')
  const [sortBy, setSortBy] = useState('sortOrder')

  const { data, isLoading, isError, refetch } = useCategories({
    search: search || undefined,
    difficulty: difficulty || undefined,
    sortBy,
    sortOrder: 'asc',
    limit: 20,
  })

  return (
    <div className="space-y-8">
      <PageHeader title={vi.categories.title} subtitle={vi.categories.subtitle} />

      <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
        <div className="relative min-w-0 flex-1 sm:min-w-[12rem]">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={vi.categories.search}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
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
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
          className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm sm:h-9 sm:w-auto"
        >
          {sortOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {vi.sort.sortBy}: {opt.label}
            </option>
          ))}
        </select>
      </div>

      {isLoading && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-48 w-full rounded-xl" />
          ))}
        </div>
      )}

      {isError && <QueryErrorState message={vi.errors.loadCategories} onRetry={() => refetch()} />}

      {data && data.data.length === 0 && (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            {vi.categories.empty}
          </CardContent>
        </Card>
      )}

      {data && data.data.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {data.data.map((category) => (
            <Link key={category.id} to={`/categories/${category.slug}`}>
              <Card className="h-full border-border/60 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-lg">{category.name}</CardTitle>
                    <Badge variant={difficultyVariant[category.difficulty]}>
                      {difficultyLabel(category.difficulty)}
                    </Badge>
                  </div>
                  <CardDescription className="line-clamp-2">
                    {category.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 gap-2 text-sm text-muted-foreground sm:grid-cols-3">
                    <div className="flex items-center gap-1">
                      <BookOpen className="h-4 w-4" />
                      {category.questionCount} {vi.categories.questions}
                    </div>
                    <div className="flex items-center gap-1">
                      <Clock className="h-4 w-4" />
                      {category.estimatedTime} {vi.categories.minutes}
                    </div>
                    <div className="flex items-center gap-1">
                      <Target className="h-4 w-4" />
                      {category.quizCount} {vi.categories.quizzes}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
