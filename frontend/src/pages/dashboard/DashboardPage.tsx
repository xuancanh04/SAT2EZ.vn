import { Link } from 'react-router-dom'
import { ArrowRight, BookOpen, Flame, RotateCcw, Target, TrendingUp } from 'lucide-react'
import { useDashboardStats } from '@/hooks/useDemo'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { QueryErrorState } from '@/components/layout/QueryErrorState'
import { PageHeader } from '@/components/layout/PageHeader'
import { StatCard } from '@/components/layout/StatCard'
import { useAuthStore } from '@/store/authStore'
import { vi } from '@/locales/vi'

export default function DashboardPage() {
  const user = useAuthStore((s) => s.user)
  const { data, isLoading, isError, refetch } = useDashboardStats()

  if (isLoading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-16 w-full max-w-lg" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-xl" />)}
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="space-y-8">
        <PageHeader title={vi.dashboard.welcome} subtitle={vi.dashboard.subtitle} />
        <QueryErrorState message={vi.errors.loadData} onRetry={() => refetch()} />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title={`${vi.dashboard.welcome}, ${user?.firstName}`}
        subtitle={vi.dashboard.subtitle}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label={vi.dashboard.questionsPracticed}
          value={data?.questionsPracticed ?? 0}
          icon={BookOpen}
        />
        <StatCard
          label={vi.dashboard.accuracy}
          value={`${data?.accuracy ?? 0}%`}
          icon={Target}
          iconClassName="bg-emerald-500/10 text-emerald-600"
        />
        <StatCard
          label={vi.dashboard.studyStreak}
          value={`${data?.studyStreak ?? 0} ngày`}
          icon={Flame}
          iconClassName="bg-orange-500/10 text-orange-600"
        />
        <StatCard
          label={vi.dashboard.predictedScore}
          value={data?.predictedScore ?? '—'}
          icon={TrendingUp}
          iconClassName="bg-violet-500/10 text-violet-600"
        />
      </div>

      {data?.inProgressAttempt && (
        <Card className="overflow-hidden border-primary/30 bg-gradient-to-r from-primary/5 via-primary/5 to-transparent shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2 text-lg">
              <RotateCcw className="h-5 w-5 text-primary" />
              Tiếp tục bài đang làm
            </CardTitle>
            <CardDescription className="text-base">{data.inProgressAttempt.quizTitle}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link to={`/quiz/${data.inProgressAttempt.quizSlug}`}>
                {vi.practice.resume}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      )}

      {data?.recentActivity && data.recentActivity.length > 0 && (
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle>Hoạt động gần đây</CardTitle>
            <CardDescription>Các bài luyện tập bạn đã hoàn thành</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.recentActivity.map((item: { id: string; quizTitle: string; scaledScore: number; accuracy: number; completedAt: string }) => (
              <div
                key={item.id}
                className="flex flex-col gap-3 rounded-xl border border-border/60 bg-muted/20 p-4 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="font-medium">{item.quizTitle}</p>
                  <p className="text-sm text-muted-foreground">
                    {new Date(item.completedAt).toLocaleDateString('vi-VN')} · {Math.round(item.accuracy)}% chính xác
                  </p>
                </div>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="text-lg font-bold text-primary">{item.scaledScore}</span>
                  <Button variant="outline" size="sm" asChild>
                    <Link to={`/results/${item.id}`}>Xem kết quả</Link>
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}
