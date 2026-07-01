import { Trophy, Medal } from 'lucide-react'
import { QueryErrorState } from '@/components/layout/QueryErrorState'
import { PageHeader } from '@/components/layout/PageHeader'
import { EmptyState } from '@/components/layout/EmptyState'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useLeaderboard } from '@/hooks/useDemo'
import { cn } from '@/lib/utils'
import { vi } from '@/locales/vi'

export default function LeaderboardPage() {
  const { data, isLoading, isError, refetch } = useLeaderboard()

  return (
    <div className="space-y-6">
      <PageHeader title={vi.leaderboard.title} subtitle={vi.leaderboard.subtitle} />
      {isLoading && <Skeleton className="h-64 w-full" />}
      {isError && <QueryErrorState message={vi.errors.loadData} onRetry={() => refetch()} />}
      {!isLoading && !isError && (!data || data.length === 0) && <EmptyState message={vi.leaderboard.empty} />}
      {data && data.length > 0 && (
        <>
          <div className="hidden md:block">
            <Card>
              <CardContent className="p-0">
                <div className="grid grid-cols-12 gap-4 border-b px-4 py-3 text-sm font-medium text-muted-foreground">
                  <div className="col-span-1">{vi.leaderboard.rank}</div>
                  <div className="col-span-7">{vi.leaderboard.student}</div>
                  <div className="col-span-2 text-center">{vi.leaderboard.score}</div>
                  <div className="col-span-2 text-center">{vi.dashboard.accuracy}</div>
                </div>
                {data.map((item: { rank: number; name: string; score: number; accuracy: number }) => (
                  <div
                    key={item.rank}
                    className={cn(
                      'grid grid-cols-12 items-center gap-4 border-b px-4 py-4 last:border-0',
                      item.rank <= 3 && 'bg-primary/5',
                    )}
                  >
                    <div className="col-span-1">
                      {item.rank === 1 ? <Trophy className="h-5 w-5 text-yellow-500" /> :
                       item.rank === 2 ? <Medal className="h-5 w-5 text-gray-400" /> :
                       item.rank === 3 ? <Medal className="h-5 w-5 text-amber-700" /> :
                       <span className="font-bold">{item.rank}</span>}
                    </div>
                    <div className="col-span-7 font-medium">{item.name}</div>
                    <div className="col-span-2 text-center font-bold text-primary">{item.score}</div>
                    <div className="col-span-2 text-center text-muted-foreground">{item.accuracy}%</div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-3 md:hidden">
            {data.map((item: { rank: number; name: string; score: number; accuracy: number }) => (
              <Card key={item.rank} className={cn(item.rank <= 3 && 'border-primary/30 bg-primary/5')}>
                <CardContent className="flex items-center gap-3 p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center">
                    {item.rank === 1 ? <Trophy className="h-6 w-6 text-yellow-500" /> :
                     item.rank === 2 ? <Medal className="h-6 w-6 text-gray-400" /> :
                     item.rank === 3 ? <Medal className="h-6 w-6 text-amber-700" /> :
                     <span className="text-lg font-bold">{item.rank}</span>}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{item.name}</p>
                    <p className="text-sm text-muted-foreground">{item.accuracy}% {vi.dashboard.accuracy.toLowerCase()}</p>
                  </div>
                  <p className="shrink-0 text-xl font-bold text-primary">{item.score}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
