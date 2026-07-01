import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, CheckCircle, XCircle, Bookmark } from 'lucide-react'
import { QueryErrorState } from '@/components/layout/QueryErrorState'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useAttemptReview, useToggleBookmark } from '@/hooks/useDemo'
import { MathContent } from '@/components/math/MathContent'
import { difficultyLabel } from '@/lib/i18n'
import { cn } from '@/lib/utils'
import { vi } from '@/locales/vi'

export default function ReviewPage() {
  const { attemptId = '' } = useParams()
  const { data, isLoading, isError, refetch } = useAttemptReview(attemptId)
  const toggleBookmark = useToggleBookmark()
  const [currentIndex, setCurrentIndex] = useState(0)

  if (isLoading) return <Skeleton className="h-96 w-full" />

  if (isError || !data) {
    return <QueryErrorState message={vi.errors.loadData} onRetry={() => refetch()} />
  }

  const q = data.questions[currentIndex]

  return (
    <div className="space-y-6">
      <Button variant="ghost" size="sm" asChild>
        <Link to={`/results/${attemptId}`}>
          <ArrowLeft className="h-4 w-4" />
          {vi.common.back}
        </Link>
      </Button>

      <div>
        <h1 className="text-2xl font-bold">{vi.review.title}</h1>
        <p className="text-muted-foreground">{data.quizTitle}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {data.questions.map((_: unknown, i: number) => (
          <button
            key={i}
            type="button"
            onClick={() => setCurrentIndex(i)}
            className={cn(
              'flex h-9 w-9 items-center justify-center rounded-md border text-sm',
              i === currentIndex && 'border-primary bg-primary text-primary-foreground',
              data.questions[i].isCorrect && 'bg-green-100',
              data.questions[i].isCorrect === false && 'bg-red-100',
            )}
          >
            {i + 1}
          </button>
        ))}
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <CardTitle>Câu {currentIndex + 1}</CardTitle>
            <div className="flex flex-wrap items-center gap-2">
              {q.isCorrect ? (
                <CheckCircle className="h-5 w-5 text-green-600" />
              ) : (
                <XCircle className="h-5 w-5 text-red-500" />
              )}
              <span className="text-sm text-muted-foreground">
                {difficultyLabel(q.difficulty)}
              </span>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => toggleBookmark.mutate(q.id)}
              >
                <Bookmark className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <MathContent as="p" content={q.content} className="text-lg" />
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border p-4">
              <p className="text-sm font-medium text-muted-foreground">{vi.review.yourAnswer}</p>
              <MathContent
                content={q.studentAnswer ?? '—'}
                className={cn('mt-1 block font-medium', q.isCorrect ? 'text-green-600' : 'text-red-500')}
              />
            </div>
            <div className="rounded-lg border p-4">
              <p className="text-sm font-medium text-muted-foreground">{vi.review.correctAnswer}</p>
              <MathContent content={q.correctAnswer} className="mt-1 block font-medium text-green-600" />
            </div>
          </div>
          {q.explanation && (
            <div className="rounded-lg bg-muted p-4">
              <p className="font-medium">{vi.review.explanation}</p>
              <MathContent content={q.explanation} className="mt-2 block text-sm" />
            </div>
          )}
          {q.stepByStep && (
            <div className="rounded-lg border p-4">
              <p className="font-medium">{vi.review.stepByStep}</p>
              <MathContent
                content={q.stepByStep}
                preserveLineBreaks
                className="mt-2 text-sm"
              />
            </div>
          )}
          <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
            <Button variant="outline" className="h-11 w-full sm:w-auto" disabled={currentIndex === 0} onClick={() => setCurrentIndex((i) => i - 1)}>
              {vi.quiz.previous}
            </Button>
            <Button className="h-11 w-full sm:w-auto" disabled={currentIndex >= data.questions.length - 1} onClick={() => setCurrentIndex((i) => i + 1)}>
              {vi.quiz.next}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
