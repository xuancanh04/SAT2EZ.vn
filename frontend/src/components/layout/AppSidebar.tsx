import { BrandLogo } from '@/components/layout/BrandLogo'
import { NavItemsList } from '@/components/layout/NavItems'

export function AppSidebar() {
  return (
    <aside className="hidden w-64 shrink-0 border-r border-sidebar-border bg-sidebar md:flex md:flex-col">
      <div className="flex shrink-0 items-center border-b border-sidebar-border px-4 py-4">
        <BrandLogo showTagline linkTo="/dashboard" size="lg" taglinePlacement="beside" className="w-full" />
      </div>
      <div className="flex-1 overflow-y-auto px-3 py-4">
        <NavItemsList />
      </div>
    </aside>
  )
}
