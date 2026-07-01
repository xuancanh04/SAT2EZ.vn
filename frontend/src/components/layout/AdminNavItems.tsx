import { LayoutDashboard, Library, Users, FolderOpen, HelpCircle, Settings, Activity } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { vi } from '@/locales/vi'

export const adminNavGroups = [
  {
    label: vi.admin.navOverview,
    items: [
      { to: '/admin', label: vi.admin.dashboard, icon: LayoutDashboard, end: true },
      { to: '/admin/attempts', label: vi.admin.attemptsPage, icon: Activity },
    ],
  },
  {
    label: vi.admin.navContent,
    items: [
      { to: '/admin/categories', label: vi.admin.categories, icon: FolderOpen },
      { to: '/admin/questions', label: vi.admin.questionsPage, icon: HelpCircle },
      { to: '/admin/quizzes', label: vi.admin.quizzes, icon: Library },
    ],
  },
  {
    label: vi.admin.navManage,
    items: [{ to: '/admin/users', label: vi.admin.users, icon: Users }],
  },
  {
    label: vi.admin.navSystem,
    items: [{ to: '/admin/settings', label: vi.admin.settings, icon: Settings }],
  },
] as const

interface AdminNavItemsListProps {
  onNavigate?: () => void
  className?: string
}

export function AdminNavItemsList({ onNavigate, className }: AdminNavItemsListProps) {
  return (
    <nav className={cn('space-y-6', className)}>
      {adminNavGroups.map((group) => (
        <div key={group.label} className="space-y-1">
          <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {group.label}
          </p>
          {group.items.map(({ to, label, icon: Icon, ...rest }) => (
            <NavLink
              key={to}
              to={to}
              end={'end' in rest ? rest.end : false}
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
              <Icon className="h-[18px] w-[18px] shrink-0" />
              {label}
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  )
}
