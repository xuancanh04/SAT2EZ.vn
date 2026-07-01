import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import { QueryErrorState } from '@/components/layout/QueryErrorState'
import { PageHeader } from '@/components/layout/PageHeader'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useAnalytics } from '@/hooks/useDemo'
import { vi } from '@/locales/vi'

export default function AnalyticsPage() {
  const { data, isLoading, isError, refetch } = useAnalytics()

  if (isLoading) return <Skeleton className="h-96 w-full" />

  if (isError) {
    return (
      <div className="space-y-6">
        <PageHeader title={vi.analytics.title} subtitle={vi.analytics.subtitle} />
        <QueryErrorState message={vi.errors.loadData} onRetry={() => refetch()} />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader title={vi.analytics.title} subtitle={vi.analytics.subtitle} />
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{vi.analytics.avgScore}</CardDescription>
            <CardTitle className="text-3xl">{data?.avgScore ?? '—'}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{vi.analytics.studyTime}</CardDescription>
            <CardTitle className="text-3xl">{data?.studyTimeMinutes ?? 0} phút</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{vi.dashboard.accuracy}</CardDescription>
            <CardTitle className="text-3xl">{data?.accuracy ?? 0}%</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{vi.analytics.satReadiness}</CardDescription>
            <CardTitle className="text-3xl">{data?.satReadiness ?? 0}%</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{vi.analytics.weeklyProgress}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data?.weeklyProgress ?? []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis domain={[0, 800]} />
                <Tooltip />
                <Bar dataKey="score" fill="#4f6ef7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle className="text-base">{vi.analytics.monthlyProgress}</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={data?.monthlyProgress ?? []}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis domain={[0, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="accuracy" stroke="#4f6ef7" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">{vi.results.weakTopics}</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {(data?.weakTopics ?? []).map((t: string) => (
                <span key={t} className="rounded-full bg-red-100 px-3 py-1 text-sm text-red-800">{t}</span>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">{vi.results.strongTopics}</CardTitle></CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {(data?.strongTopics ?? []).map((t: string) => (
                <span key={t} className="rounded-full bg-green-100 px-3 py-1 text-sm text-green-800">{t}</span>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
