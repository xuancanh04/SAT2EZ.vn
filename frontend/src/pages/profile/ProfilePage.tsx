import { Trophy } from 'lucide-react'
import { QueryErrorState } from '@/components/layout/QueryErrorState'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useProfile } from '@/hooks/useDemo'
import { useAuthStore } from '@/store/authStore'
import { vi } from '@/locales/vi'

export default function ProfilePage() {
  const storeUser = useAuthStore((s) => s.user)
  const { data, isLoading, isError, refetch } = useProfile()

  const user = data ?? storeUser

  if (isLoading) return <Skeleton className="h-64 w-full" />

  if (isError && !storeUser) {
    return (
      <div className="space-y-6">
        <PageHeader title={vi.profile.title} subtitle={vi.profile.subtitle} />
        <QueryErrorState message={vi.errors.loadData} onRetry={() => refetch()} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader title={vi.profile.title} subtitle={vi.profile.subtitle} />
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{user?.firstName} {user?.lastName}</CardTitle>
            <CardDescription>{user?.email}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
              <span className="text-muted-foreground">{vi.profile.targetScore}</span>
              <span className="font-bold text-primary">{user?.targetSatScore ?? '—'}</span>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
              <span className="text-muted-foreground">{vi.profile.currentScore}</span>
              <span className="font-bold">{(data as { currentSatScore?: number })?.currentSatScore ?? '—'}</span>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row sm:justify-between">
              <span className="shrink-0 text-muted-foreground">{vi.profile.studyGoal}</span>
              <span className="text-sm sm:text-right">{(data as { studyGoal?: string })?.studyGoal ?? '—'}</span>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="h-5 w-5 text-primary" />
              {vi.profile.achievements}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {(data as { achievements?: Array<{ id: string; title: string; description: string; icon: string }> })?.achievements?.length ? (
              <div className="space-y-3">
                {(data as { achievements: Array<{ id: string; title: string; description: string; icon: string }> }).achievements.map((a) => (
                  <div key={a.id} className="flex items-center gap-3 rounded-lg border p-3">
                    <span className="text-2xl">{a.icon}</span>
                    <div>
                      <p className="font-medium">{a.title}</p>
                      <p className="text-sm text-muted-foreground">{a.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">{vi.common.noData}</p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
