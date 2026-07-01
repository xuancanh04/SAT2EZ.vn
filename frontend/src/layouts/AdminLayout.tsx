import { useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { AppHeader } from '@/components/layout/AppHeader'
import { AppFooter } from '@/components/layout/AppFooter'
import { BrandLogo } from '@/components/layout/BrandLogo'
import { AdminNavItemsList } from '@/components/layout/AdminNavItems'
import { MobileNavDrawer } from '@/components/layout/MobileNavDrawer'
import { Badge } from '@/components/ui/badge'
import { vi } from '@/locales/vi'

function AdminSidebar() {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-sidebar-border bg-sidebar md:flex md:flex-col">
      <div className="flex shrink-0 flex-col gap-2 border-b border-sidebar-border px-4 py-4">
        <BrandLogo linkTo="/admin" size="lg" className="w-full" />
        <Badge variant="secondary" className="w-fit text-[10px] uppercase tracking-wide">
          {vi.admin.adminBadge}
        </Badge>
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <AdminNavItemsList />
      </div>
    </aside>
  )
}

export default function AdminLayout() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMobileNavOpen(false)
  }, [location.pathname])

  useEffect(() => {
    document.body.style.overflow = mobileNavOpen ? 'hidden' : ''
    return () => {
      document.body.style.overflow = ''
    }
  }, [mobileNavOpen])

  return (
    <div className="flex min-h-svh w-full flex-col overflow-x-hidden">
      <div className="flex min-h-0 flex-1">
        <AdminSidebar />
        <MobileNavDrawer open={mobileNavOpen} onClose={() => setMobileNavOpen(false)} variant="admin" />
        <div className="flex min-w-0 flex-1 flex-col app-surface">
          <AppHeader onMenuClick={() => setMobileNavOpen(true)} homeLink="/admin" />
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-background p-4 pb-8 sm:p-5 md:p-6 lg:p-8">
            <div className="mx-auto w-full max-w-7xl">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
      <AppFooter className="w-full" variant="compact" />
    </div>
  )
}
