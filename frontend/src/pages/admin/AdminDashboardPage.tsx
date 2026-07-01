import { Link } from 'react-router-dom'
import {
  Activity,
  BookOpen,
  ClipboardList,
  Users,
  UserCheck,
  Shield,
  FolderOpen,
  Settings,
} from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { QueryErrorState } from '@/components/layout/QueryErrorState'
import { StatCard } from '@/components/layout/StatCard'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { useAdminStats } from '@/hooks/useAdmin'
import { useAuthStore } from '@/store/authStore'
import { vi } from '@/locales/vi'

const quickLinks = [
  { to: '/admin/users', label: vi.admin.users, icon: Users },
  { to: '/admin/categories', label: vi.admin.categories, icon: FolderOpen },
  { to: '/admin/questions', label: vi.admin.questionsPage, icon: BookOpen },
  { to: '/admin/quizzes', label: vi.admin.quizzes, icon: ClipboardList },
  { to: '/admin/attempts', label: vi.admin.attemptsPage, icon: Activity },
  { to: '/admin/settings', label: vi.admin.settings, icon: Settings },
]

export default function AdminDashboardPage() {
  const user = useAuthStore((s) => s.user)
  const { data, isLoading, isError, refetch } = useAdminStats()

  if (isLoading) {
    return (
      <div className="space-y-8">
        <Skeleton className="h-16 w-full max-w-lg" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="space-y-6">
        <PageHeader title={vi.admin.dashboard} subtitle={vi.admin.subtitle} />
        <QueryErrorState onRetry={() => refetch()} />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title={`${vi.admin.welcome}, ${user?.firstName}`}
        subtitle={vi.admin.subtitle}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={vi.admin.statUsers} value={data?.totalUsers ?? 0} icon={Users} />
        <StatCard
          label={vi.admin.statActiveUsers}
          value={data?.activeUsers ?? 0}
          icon={UserCheck}
          iconClassName="bg-emerald-500/10 text-emerald-600"
        />
        <StatCard
          label={vi.admin.statStudents}
          value={data?.students ?? 0}
          icon={Users}
          iconClassName="bg-sky-500/10 text-sky-600"
        />
        <StatCard
          label={vi.admin.statAdmins}
          value={data?.admins ?? 0}
          icon={Shield}
          iconClassName="bg-violet-500/10 text-violet-600"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label={vi.admin.statCategories}
          value={data?.activeCategories ?? 0}
          icon={FolderOpen}
          trend={`${data?.totalCategories ?? 0} tổng`}
        />
        <StatCard label={vi.admin.statQuestions} value={data?.totalQuestions ?? 0} icon={BookOpen} />
        <StatCard
          label={vi.admin.statPublishedQuestions}
          value={data?.publishedQuestions ?? 0}
          icon={BookOpen}
          iconClassName="bg-primary/10 text-primary"
        />
        <StatCard label={vi.admin.statQuizzes} value={data?.totalQuizzes ?? 0} icon={ClipboardList} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label={vi.admin.statPublished}
          value={data?.quizzesByStatus.published ?? 0}
          icon={Activity}
          iconClassName="bg-primary/10 text-primary"
        />
        <StatCard
          label={vi.admin.statAttemptsToday}
          value={data?.attemptsToday ?? 0}
          icon={Activity}
          trend={`${data?.totalAttempts ?? 0} ${vi.admin.statAttempts.toLowerCase()}`}
        />
        <StatCard
          label={vi.admin.statCompletedAttempts}
          value={data?.completedAttempts ?? 0}
          icon={Activity}
          iconClassName="bg-emerald-500/10 text-emerald-600"
        />
        <StatCard
          label={vi.admin.statDraft}
          value={data?.quizzesByStatus.draft ?? 0}
          icon={ClipboardList}
          trend={`${data?.quizzesByStatus.archived ?? 0} ${vi.admin.statArchived.toLowerCase()}`}
        />
      </div>

      <Card>
        <CardContent className="p-6">
          <p className="mb-4 text-sm font-semibold">{vi.admin.quickLinks}</p>
          <div className="flex flex-wrap gap-2">
            {quickLinks.map(({ to, label, icon: Icon }) => (
              <Button key={to} variant="outline" size="sm" asChild>
                <Link to={to}>
                  <Icon className="mr-2 h-4 w-4" />
                  {label}
                </Link>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
