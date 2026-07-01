import { Link } from 'react-router-dom'
import { Clock, FileQuestion, Play } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { difficultyLabel } from '@/lib/i18n'
import { vi } from '@/locales/vi'
import type { Quiz } from '@/services/quizService'

const difficultyVariant = {
  EASY: 'success',
  MEDIUM: 'warning',
  HARD: 'warning',
  EXPERT: 'destructive',
} as const

interface QuizCardProps {
  quiz: Quiz
}

export function QuizCard({ quiz }: QuizCardProps) {
  return (
    <Card className="group flex h-full flex-col border-border/60 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-lg hover:shadow-primary/5">
      <CardHeader className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <CardTitle className="text-lg leading-snug transition-colors group-hover:text-primary">
            {quiz.title}
          </CardTitle>
          <Badge variant={difficultyVariant[quiz.difficulty]}>
            {difficultyLabel(quiz.difficulty)}
          </Badge>
        </div>
        <CardDescription className="line-clamp-2 leading-relaxed">
          {quiz.description ?? quiz.category.name}
        </CardDescription>
      </CardHeader>
      <CardContent className="mt-auto space-y-4">
        <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-muted/60 px-2 py-1">
            <FileQuestion className="h-3.5 w-3.5" />
            {quiz.questionCount} {vi.practice.questionCount}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md bg-muted/60 px-2 py-1">
            <Clock className="h-3.5 w-3.5" />
            {quiz.estimatedTime} {vi.practice.estimatedTime}
          </span>
        </div>
        <Button asChild className="h-11 w-full">
          <Link to={`/quiz/${quiz.slug}`}>
            <Play className="h-4 w-4" />
            {quiz.isMockTest ? vi.mockTests.start : vi.practice.start}
          </Link>
        </Button>
      </CardContent>
    </Card>
  )
}
