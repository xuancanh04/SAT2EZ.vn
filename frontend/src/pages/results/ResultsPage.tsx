import { Link, useParams } from 'react-router-dom'
import { Trophy, CheckCircle, XCircle, MinusCircle, Clock } from 'lucide-react'
import { QueryErrorState } from '@/components/layout/QueryErrorState'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useAttemptResult } from '@/hooks/useDemo'
import { vi } from '@/locales/vi'

export default function ResultsPage() {
  const { attemptId = '' } = useParams()
  const { data, isLoading, isError, refetch } = useAttemptResult(attemptId)

  if (isLoading) return <Skeleton className="h-96 w-full" />

  if (isError || !data) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <QueryErrorState message={vi.errors.loadData} onRetry={() => refetch()} />
      </div>
    )
  }

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m} phút ${sec} giây`
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="text-center">
        <Trophy className="mx-auto h-12 w-12 text-primary" />
        <h1 className="mt-4 text-2xl font-bold">{vi.results.title}</h1>
        <p className="text-muted-foreground">{data.quizTitle}</p>
      </div>

      <Card className="border-primary/30 bg-primary/5">
        <CardHeader className="text-center">
          <CardDescription>{vi.results.scaledScore}</CardDescription>
          <CardTitle className="text-5xl font-bold text-primary sm:text-6xl">{data.scaledScore}</CardTitle>
          {data.predictedScore && (
            <p className="text-sm text-muted-foreground">
              Điểm dự đoán SAT: <strong>{data.predictedScore}</strong>
            </p>
          )}
        </CardHeader>
      </Card>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="flex flex-col items-center pt-6">
            <CheckCircle className="h-8 w-8 text-green-600" />
            <p className="mt-2 text-2xl font-bold">{data.correctCount}</p>
            <p className="text-sm text-muted-foreground">{vi.results.correct}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col items-center pt-6">
            <XCircle className="h-8 w-8 text-red-500" />
            <p className="mt-2 text-2xl font-bold">{data.wrongCount}</p>
            <p className="text-sm text-muted-foreground">{vi.results.wrong}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col items-center pt-6">
            <MinusCircle className="h-8 w-8 text-muted-foreground" />
            <p className="mt-2 text-2xl font-bold">{data.skippedCount}</p>
            <p className="text-sm text-muted-foreground">{vi.results.skipped}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col items-center pt-6">
            <Clock className="h-8 w-8 text-primary" />
            <p className="mt-2 text-2xl font-bold">{Math.round(data.accuracy)}%</p>
            <p className="text-sm text-muted-foreground">{vi.results.accuracy}</p>
          </CardContent>
        </Card>
      </div>

      {data.weakTopics && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader><CardTitle className="text-base">{vi.results.weakTopics}</CardTitle></CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {(data.weakTopics as string[]).map((t) => (
                  <span key={t} className="rounded-full bg-red-100 px-3 py-1 text-sm text-red-800">{t}</span>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-base">{vi.results.strongTopics}</CardTitle></CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {(data.strongTopics as string[]).map((t) => (
                  <span key={t} className="rounded-full bg-green-100 px-3 py-1 text-sm text-green-800">{t}</span>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {data.completionTime && (
        <p className="text-center text-sm text-muted-foreground">
          {vi.results.completionTime}: {formatTime(data.completionTime)}
        </p>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-center">
        <Button variant="outline" className="h-11 w-full sm:w-auto" asChild>
          <Link to={`/review/${attemptId}`}>{vi.results.reviewAnswers}</Link>
        </Button>
        <Button className="h-11 w-full sm:w-auto" asChild>
          <Link to={`/quiz/${data.quizSlug}`}>{vi.results.retry}</Link>
        </Button>
        <Button variant="ghost" className="h-11 w-full sm:w-auto" asChild>
          <Link to="/dashboard">{vi.errors.goDashboard}</Link>
        </Button>
      </div>
    </div>
  )
}
