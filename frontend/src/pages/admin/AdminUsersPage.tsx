import { useState } from 'react'
import { Search } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { QueryErrorState } from '@/components/layout/QueryErrorState'
import { EmptyState } from '@/components/layout/EmptyState'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { useAdminUsers, useUpdateAdminUser } from '@/hooks/useAdmin'
import { useAuthStore } from '@/store/authStore'
import { cn } from '@/lib/utils'
import { vi } from '@/locales/vi'

export default function AdminUsersPage() {
  const [search, setSearch] = useState('')
  const currentUserId = useAuthStore((s) => s.user?.id)
  const { data, isLoading, isError, refetch } = useAdminUsers({
    search: search || undefined,
    limit: 20,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  })
  const updateUser = useUpdateAdminUser()

  return (
    <div className="space-y-6">
      <PageHeader title={vi.admin.users} subtitle={vi.admin.usersSubtitle} />

      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder={vi.admin.usersSearch}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="h-11 pl-9"
        />
      </div>

      {isLoading && <Skeleton className="h-64 w-full" />}
      {isError && <QueryErrorState onRetry={() => refetch()} />}
      {!isLoading && !isError && data?.data.length === 0 && (
        <EmptyState message={vi.admin.usersEmpty} />
      )}

      {data && data.data.length > 0 && (
        <div className="space-y-3">
          {data.data.map((user) => (
            <Card key={user.id} className={cn(!user.isActive && 'opacity-70')}>
              <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-semibold">
                      {user.firstName} {user.lastName}
                    </p>
                    <Badge variant={user.role === 'ADMIN' ? 'default' : 'secondary'}>
                      {user.role === 'ADMIN' ? vi.admin.roleAdmin : vi.admin.roleStudent}
                    </Badge>
                    <Badge variant={user.isActive ? 'outline' : 'destructive'}>
                      {user.isActive ? vi.admin.statusActive : vi.admin.statusInactive}
                    </Badge>
                  </div>
                  <p className="truncate text-sm text-muted-foreground">{user.email}</p>
                  <p className="text-xs text-muted-foreground">
                    {vi.admin.joinedAt}: {new Date(user.createdAt).toLocaleDateString('vi-VN')}
                  </p>
                </div>
                {user.id !== currentUserId && (
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="shrink-0"
                      disabled={updateUser.isPending}
                      onClick={() =>
                        updateUser.mutate({
                          id: user.id,
                          role: user.role === 'ADMIN' ? 'STUDENT' : 'ADMIN',
                        })
                      }
                    >
                      {user.role === 'ADMIN' ? vi.admin.makeStudent : vi.admin.makeAdmin}
                    </Button>
                    <Button
                      variant={user.isActive ? 'outline' : 'default'}
                      size="sm"
                      className="shrink-0"
                      disabled={updateUser.isPending}
                      onClick={() =>
                        updateUser.mutate({ id: user.id, isActive: !user.isActive })
                      }
                    >
                      {user.isActive ? vi.admin.deactivate : vi.admin.activate}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
