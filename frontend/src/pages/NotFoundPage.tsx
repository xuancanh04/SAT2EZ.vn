import { Link } from 'react-router-dom'
import { ArrowLeft, FileQuestion } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { AppFooter } from '@/components/layout/AppFooter'
import { useAuthStore } from '@/store/authStore'
import { getRoleHomePath } from '@/lib/auth'
import { vi } from '@/locales/vi'

export default function NotFoundPage() {
  const { isAuthenticated, user } = useAuthStore()
  const homePath = user ? getRoleHomePath(user.role) : '/'

  return (
    <div className="flex min-h-svh flex-col app-surface">
      <div className="flex flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10">
          <FileQuestion className="h-10 w-10 text-primary" />
        </div>
        <div className="space-y-2">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">404</p>
          <h1 className="text-2xl font-bold sm:text-3xl">{vi.errors.notFound}</h1>
          <p className="max-w-md text-muted-foreground">
            Trang bạn tìm không tồn tại hoặc đã được di chuyển.
          </p>
        </div>
        <div className="flex flex-col gap-2 sm:flex-row">
          {isAuthenticated ? (
            <Button asChild>
              <Link to={homePath}>{vi.errors.goDashboard}</Link>
            </Button>
          ) : (
            <Button asChild>
              <Link to="/">{vi.auth.signIn}</Link>
            </Button>
          )}
          {isAuthenticated && (
            <Button variant="outline" asChild>
              <Link to="/practice">
                <ArrowLeft className="h-4 w-4" />
                {vi.nav.practice}
              </Link>
            </Button>
          )}
        </div>
      </div>
      <AppFooter variant="compact" guestMode={!isAuthenticated} />
    </div>
  )
}
