import { Outlet } from 'react-router-dom'
import { BrandLogo } from '@/components/layout/BrandLogo'
import { AppFooter } from '@/components/layout/AppFooter'
import { vi } from '@/locales/vi'

export default function AuthLayout() {
  return (
    <div className="flex min-h-svh flex-col bg-background">
      <header className="border-b border-border/60 px-4 py-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <BrandLogo linkTo="/" size="lg" />
          <p className="text-sm leading-relaxed text-muted-foreground sm:max-w-xs sm:text-right">
            {vi.app.tagline}
          </p>
        </div>
      </header>
      <div className="flex flex-1 flex-col items-center justify-center p-4 sm:p-6 md:p-10">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>
      <AppFooter variant="compact" className="pb-[max(1rem,env(safe-area-inset-bottom))]" />
    </div>
  )
}
