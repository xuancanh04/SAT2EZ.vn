import { Bell, LogOut, Menu, Settings } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BrandLogo } from '@/components/layout/BrandLogo'
import { Button } from '@/components/ui/button'
import { useAuthStore } from '@/store/authStore'
import { useUnreadCount } from '@/hooks/useDemo'
import { authService } from '@/services/authService'
import { cn } from '@/lib/utils'
import { vi } from '@/locales/vi'

interface AppHeaderProps {
  onMenuClick?: () => void
  homeLink?: string
}

function UserAvatar({ name }: { name: string }) {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  return (
    <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary ring-2 ring-background">
      {initials}
    </div>
  )
}

export function AppHeader({ onMenuClick, homeLink = '/dashboard' }: AppHeaderProps) {
  const { user, logout } = useAuthStore()
  const { data: unreadData } = useUnreadCount()
  const unreadCount = unreadData?.count ?? 0
  const fullName = `${user?.firstName ?? ''} ${user?.lastName ?? ''}`.trim()

  const handleLogout = async () => {
    try {
      await authService.logout()
    } finally {
      logout()
    }
  }

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border/60 bg-background/80 px-3 backdrop-blur-md sm:px-4 md:px-6">
      <div className="flex min-w-0 flex-1 items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          className="shrink-0 md:hidden"
          onClick={onMenuClick}
          aria-label={vi.nav.openMenu}
        >
          <Menu className="h-5 w-5" />
        </Button>
        <div className="md:hidden">
          <BrandLogo linkTo={homeLink} size="md" />
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <Button variant="ghost" size="icon" className="relative h-10 w-10 rounded-full" asChild>
          <Link to="/notifications">
            <Bell className="h-[18px] w-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
            <span className="sr-only">{vi.nav.notifications}</span>
          </Link>
        </Button>
        <Button variant="ghost" size="icon" className="hidden h-10 w-10 rounded-full sm:inline-flex" asChild>
          <Link to="/settings">
            <Settings className="h-[18px] w-[18px]" />
            <span className="sr-only">{vi.nav.settings}</span>
          </Link>
        </Button>
        <Link
          to="/profile"
          className={cn('ml-1 hidden items-center gap-2.5 rounded-full py-1 pl-1 pr-3 transition-colors hover:bg-accent sm:flex')}
        >
          <UserAvatar name={fullName || 'U'} />
          <span className="max-w-32 truncate text-sm font-medium">{fullName}</span>
        </Link>
        <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full" onClick={handleLogout} title={vi.nav.logout}>
          <LogOut className="h-[18px] w-[18px]" />
          <span className="sr-only">{vi.nav.logout}</span>
        </Button>
      </div>
    </header>
  )
}
