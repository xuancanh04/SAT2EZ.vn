import { Navigate, Outlet } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { Skeleton } from '@/components/ui/skeleton'
import { getRoleHomePath } from '@/lib/auth'
import type { UserRole } from '@/types'

function AuthLoading() {
  return (
    <div className="flex min-h-svh items-center justify-center">
      <Skeleton className="h-8 w-48" />
    </div>
  )
}

interface ProtectedRouteProps {
  allowedRoles?: UserRole[]
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
  const { isAuthenticated, user, hasHydrated } = useAuthStore()

  if (!hasHydrated) {
    return <AuthLoading />
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />
  }

  if (allowedRoles && user && !allowedRoles.includes(user.role)) {
    return <Navigate to={getRoleHomePath(user.role)} replace />
  }

  return <Outlet />
}

export function GuestRoute() {
  const { isAuthenticated, user, hasHydrated } = useAuthStore()

  if (!hasHydrated) {
    return <AuthLoading />
  }

  if (isAuthenticated && user) {
    return <Navigate to={getRoleHomePath(user.role)} replace />
  }

  return <Outlet />
}

export function RootRedirect() {
  const { isAuthenticated, user, hasHydrated } = useAuthStore()

  if (!hasHydrated) {
    return <AuthLoading />
  }

  if (!isAuthenticated || !user) {
    return <Navigate to="/" replace />
  }

  return <Navigate to={getRoleHomePath(user.role)} replace />
}
