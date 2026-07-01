import { NavLink } from 'react-router-dom'
import {
  BarChart3,
  BookOpen,
  Bookmark,
  GraduationCap,
  History,
  LayoutDashboard,
  Library,
  Trophy,
  User,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { vi } from '@/locales/vi'

export const navGroups = [
  {
    label: 'Tổng quan',
    items: [
      { to: '/dashboard', label: vi.nav.dashboard, icon: LayoutDashboard },
    ],
  },
  {
    label: 'Luyện tập',
    items: [
      { to: '/categories', label: vi.nav.categories, icon: BookOpen },
      { to: '/practice', label: vi.nav.practice, icon: Library },
      { to: '/mock-tests', label: vi.nav.mockTests, icon: GraduationCap },
    ],
  },
  {
    label: 'Tiến độ',
    items: [
      { to: '/bookmarks', label: vi.nav.bookmarks, icon: Bookmark },
      { to: '/history', label: vi.nav.history, icon: History },
      { to: '/analytics', label: vi.nav.analytics, icon: BarChart3 },
      { to: '/leaderboard', label: vi.nav.leaderboard, icon: Trophy },
    ],
  },
  {
    label: 'Tài khoản',
    items: [
      { to: '/profile', label: vi.nav.profile, icon: User },
    ],
  },
] as const

interface NavItemsListProps {
  onNavigate?: () => void
  className?: string
}

export function NavItemsList({ onNavigate, className }: NavItemsListProps) {
  return (
    <nav className={cn('space-y-6', className)}>
      {navGroups.map((group) => (
        <div key={group.label} className="space-y-1">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {group.label}
          </p>
          {group.items.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={onNavigate}
              className={({ isActive }) =>
                cn(
                  'group flex min-h-10 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all',
                  isActive
                    ? 'bg-primary text-primary-foreground shadow-sm shadow-primary/20'
                    : 'text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
                )
              }
            >
              <Icon className={cn('h-[18px] w-[18px] shrink-0')} />
              {label}
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  )
}
