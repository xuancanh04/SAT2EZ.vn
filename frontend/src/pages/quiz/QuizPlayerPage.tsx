import { useEffect, useRef, useState, useCallback } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Calculator, Clock, Flag, ChevronLeft, ChevronRight } from 'lucide-react'
import { DesmosCalculator } from '@/components/quiz/DesmosCalculator'
import { MathContent } from '@/components/math/MathContent'
import { QueryErrorState } from '@/components/layout/QueryErrorState'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { attemptService } from '@/services/demoService'
import { getApiErrorMessage } from '@/api/client'
import { cn } from '@/lib/utils'
import { vi } from '@/locales/vi'

interface Question {
  id: string
  content: string
  answers: Array<{ id: string; content: string }>
  selectedAnswerId: string | null
  isFlagged: boolean
}

interface AttemptState {
  attemptId: string
  quizTitle: string
  quizSlug: string
  isMockTest?: boolean
  timeLimit: number | null
  timeRemainingSeconds?: number | null
  currentIndex: number
  questions: Question[]
}

function QuestionPalette({
  questions,
  currentIndex,
  onSelect,
  className,
}: {
  questions: Question[]
  currentIndex: number
  onSelect: (index: number) => void
  className?: string
}) {
  return (
    <div className={cn('flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden', className)}>
      {questions.map((q, i) => (
        <button
          key={q.id}
          type="button"
          onClick={() => onSelect(i)}
          className={cn(
            'flex h-10 min-w-10 shrink-0 items-center justify-center rounded-md border text-sm font-medium',
            i === currentIndex && 'border-primary bg-primary text-primary-foreground',
            q.selectedAnswerId && i !== currentIndex && 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
            q.isFlagged && 'ring-2 ring-orange-400',
          )}
        >
          {i + 1}
        </button>
      ))}
    </div>
  )
}

export default function QuizPlayerPage() {
  const { slug = '' } = useParams()
  const navigate = useNavigate()
  const [attempt, setAttempt] = useState<AttemptState | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [timeLeft, setTimeLeft] = useState<number | null>(null)
  const [showSubmit, setShowSubmit] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [showCalculator, setShowCalculator] = useState(false)
  const autoSubmittedRef = useRef(false)

  const loadAttempt = useCallback(() => {
    setLoading(true)
    setLoadError(null)
    autoSubmittedRef.current = false
    attemptService
      .start(slug)
      .then((data) => {
        setAttempt(data)
        setCurrentIndex(data.currentIndex ?? 0)
        if (data.timeRemainingSeconds != null) {
          setTimeLeft(data.timeRemainingSeconds)
        } else if (data.timeLimit) {
          setTimeLeft(data.timeLimit * 60)
        } else {
          setTimeLeft(null)
        }
        setLoading(false)
      })
      .catch((err) => {
        setLoadError(getApiErrorMessage(err))
        setLoading(false)
      })
  }, [slug])

  useEffect(() => {
    loadAttempt()
  }, [loadAttempt])

  const handleSubmit = useCallback(async () => {
    if (!attempt || submitting) return
    setSubmitting(true)
    setSubmitError(null)
    try {
      const result = await attemptService.submit(attempt.attemptId)
      navigate(`/results/${result.attemptId}`)
    } catch (err) {
      setSubmitError(getApiErrorMessage(err))
      setSubmitting(false)
    }
  }, [attempt, submitting, navigate])

  useEffect(() => {
    if (timeLeft === null || timeLeft > 0) return
    if (!attempt || autoSubmittedRef.current) return
    autoSubmittedRef.current = true
    setShowSubmit(false)
    void handleSubmit()
  }, [timeLeft, attempt, handleSubmit])

  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0) return
    const t = setInterval(() => setTimeLeft((s) => (s !== null && s > 0 ? s - 1 : 0)), 1000)
    return () => clearInterval(t)
  }, [timeLeft])

  const currentQ = attempt?.questions[currentIndex]

  const saveAnswer = useCallback(async (questionId: string, answerId: string) => {
    if (!attempt) return
    setAttempt((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        questions: prev.questions.map((q) =>
          q.id === questionId ? { ...q, selectedAnswerId: answerId } : q,
        ),
      }
    })
    await attemptService.saveAnswer(attempt.attemptId, { questionId, answerId, currentIndex })
  }, [attempt, currentIndex])

  const toggleFlag = async () => {
    if (!attempt || !currentQ) return
    const newFlagged = !currentQ.isFlagged
    setAttempt((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        questions: prev.questions.map((q) =>
          q.id === currentQ.id ? { ...q, isFlagged: newFlagged } : q,
        ),
      }
    })
    await attemptService.saveAnswer(attempt.attemptId, {
      questionId: currentQ.id,
      answerId: currentQ.selectedAnswerId ?? undefined,
      isFlagged: newFlagged,
      currentIndex,
    })
  }

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  const answered = attempt?.questions.filter((q) => q.selectedAnswerId).length ?? 0
  const flagged = attempt?.questions.filter((q) => q.isFlagged).length ?? 0
  const total = attempt?.questions.length ?? 0
  const backTo = attempt?.isMockTest ? '/mock-tests' : '/practice'

  if (loading) return <Skeleton className="h-96 w-full" />
  if (loadError) {
    return (
      <div className="space-y-4">
        <QueryErrorState message={loadError} onRetry={loadAttempt} />
      </div>
    )
  }
  if (!attempt) return <QueryErrorState message={vi.errors.loadData} onRetry={loadAttempt} />

  return (
    <div className="space-y-3 sm:space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Button variant="ghost" size="sm" className="w-fit shrink-0" asChild>
          <Link to={backTo}>
            <ArrowLeft className="h-4 w-4" />
            {vi.common.back}
          </Link>
        </Button>
        <h1 className="min-w-0 text-center text-base font-semibold leading-snug sm:flex-1 sm:text-lg">
          {attempt.quizTitle}
        </h1>
        <div className="flex items-center justify-center gap-2 sm:justify-end">
          <Button
            variant={showCalculator ? 'default' : 'outline'}
            size="sm"
            className="h-10"
            onClick={() => setShowCalculator((v) => !v)}
            aria-label={showCalculator ? vi.quiz.closeCalculator : vi.quiz.openCalculator}
            aria-pressed={showCalculator}
          >
            <Calculator className="h-4 w-4" />
            <span className="sr-only sm:not-sr-only">{vi.quiz.calculator}</span>
          </Button>
          {timeLeft !== null && (
            <div className={cn('flex h-10 items-center gap-1 rounded-md border px-3 font-mono text-sm', timeLeft < 60 && 'border-destructive text-destructive')}>
              <Clock className="h-4 w-4 shrink-0" />
              {formatTime(timeLeft)}
            </div>
          )}
        </div>
      </div>

      {timeLeft === 0 && submitting && (
        <p className="text-center text-sm font-medium text-destructive">Hết giờ — đang nộp bài tự động...</p>
      )}

      <div className="h-2 rounded-full bg-muted">
        <div
          className="h-2 rounded-full bg-primary transition-all"
          style={{ width: `${((currentIndex + 1) / total) * 100}%` }}
        />
      </div>

      <QuestionPalette
        questions={attempt.questions}
        currentIndex={currentIndex}
        onSelect={setCurrentIndex}
        className="lg:hidden"
      />

      <div className="grid gap-4 lg:grid-cols-4">
        <Card className="lg:col-span-3">
          <CardHeader className="space-y-3 pb-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <CardTitle className="text-base">
                Câu {currentIndex + 1} / {total}
              </CardTitle>
              <Button
                variant={currentQ?.isFlagged ? 'default' : 'outline'}
                size="sm"
                className="h-10 w-full sm:w-auto"
                onClick={toggleFlag}
              >
                <Flag className="h-4 w-4" />
                {vi.quiz.markReview}
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4 sm:space-y-6">
            <MathContent as="p" content={currentQ?.content ?? ''} className="text-base leading-relaxed sm:text-lg" />
            <div className="space-y-2">
              {currentQ?.answers.map((ans) => (
                <button
                  key={ans.id}
                  type="button"
                  onClick={() => saveAnswer(currentQ.id, ans.id)}
                  className={cn(
                    'w-full rounded-lg border p-3 text-left text-sm transition-colors active:bg-accent sm:p-4 sm:text-base',
                    currentQ.selectedAnswerId === ans.id && 'border-primary bg-primary/10',
                  )}
                >
                  <MathContent content={ans.content} className="text-sm sm:text-base" />
                </button>
              ))}
            </div>
            <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-between sm:pt-4">
              <Button
                variant="outline"
                className="h-11 w-full sm:w-auto"
                disabled={currentIndex === 0}
                onClick={() => setCurrentIndex((i) => i - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
                {vi.quiz.previous}
              </Button>
              {currentIndex < total - 1 ? (
                <Button className="h-11 w-full sm:w-auto" onClick={() => setCurrentIndex((i) => i + 1)}>
                  {vi.quiz.next}
                  <ChevronRight className="h-4 w-4" />
                </Button>
              ) : (
                <Button className="h-11 w-full sm:w-auto" onClick={() => setShowSubmit(true)}>
                  {vi.quiz.submit}
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="hidden lg:block">
          <CardHeader>
            <CardTitle className="text-sm">Bảng câu hỏi</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-5 gap-2">
              {attempt.questions.map((q, i) => (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(i)}
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-md border text-sm font-medium',
                    i === currentIndex && 'border-primary bg-primary text-primary-foreground',
                    q.selectedAnswerId && i !== currentIndex && 'bg-green-100 text-green-800',
                    q.isFlagged && 'ring-2 ring-orange-400',
                  )}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            <Button className="mt-4 h-11 w-full" onClick={() => setShowSubmit(true)}>
              {vi.quiz.submit}
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="sticky bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-20 lg:hidden">
        <Button className="h-11 w-full shadow-lg" onClick={() => setShowSubmit(true)}>
          {vi.quiz.submit}
        </Button>
      </div>

      <DesmosCalculator open={showCalculator} onOpenChange={setShowCalculator} />

      {showSubmit && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4">
          <Card className="w-full max-w-md rounded-b-none sm:rounded-b-xl">
            <CardHeader>
              <CardTitle>Xác nhận nộp bài</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
              {submitError && (
                <p className="rounded-lg border border-destructive/20 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                  {submitError}
                </p>
              )}
              <div className="grid grid-cols-3 gap-2 text-center sm:gap-4">
                <div><p className="text-xl font-bold text-green-600 sm:text-2xl">{answered}</p><p className="text-xs text-muted-foreground sm:text-sm">Đã trả lời</p></div>
                <div><p className="text-xl font-bold text-orange-500 sm:text-2xl">{flagged}</p><p className="text-xs text-muted-foreground sm:text-sm">Đánh dấu</p></div>
                <div><p className="text-xl font-bold sm:text-2xl">{total - answered}</p><p className="text-xs text-muted-foreground sm:text-sm">Chưa trả lời</p></div>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Button variant="outline" className="h-11 flex-1" onClick={() => { setShowSubmit(false); setSubmitError(null) }}>{vi.common.cancel}</Button>
                <Button className="h-11 flex-1" onClick={handleSubmit} disabled={submitting}>
                  {submitting ? 'Đang nộp...' : vi.quiz.submit}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
