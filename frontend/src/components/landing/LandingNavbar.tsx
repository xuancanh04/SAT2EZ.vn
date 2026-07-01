import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { BrandLogo } from '@/components/layout/BrandLogo'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { vi } from '@/locales/vi'

interface LandingNavbarProps {
  onOpenLogin: () => void
  onOpenRegister: () => void
}

export function LandingNavbar({ onOpenLogin, onOpenRegister }: LandingNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="landing-nav-enter sticky top-0 z-40 border-b border-border/60 bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex min-h-[4.75rem] max-w-7xl items-center justify-between gap-4 px-4 py-2 sm:px-6 lg:px-8">
        <BrandLogo showTagline linkTo="/" size="lg" className="shrink-0" />

        <div className="hidden items-center gap-2 md:flex">
          <Button variant="outline" onClick={onOpenLogin}>
            {vi.auth.signIn}
          </Button>
          <Button onClick={onOpenRegister}>{vi.landing.ctaStart}</Button>
        </div>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-border md:hidden"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label={mobileOpen ? 'Đóng menu' : vi.nav.openMenu}
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <div
        className={cn(
          'border-t border-border/60 bg-background md:hidden',
          mobileOpen ? 'block' : 'hidden',
        )}
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 py-3 sm:px-6">
          <Button variant="outline" onClick={() => { setMobileOpen(false); onOpenLogin() }}>
            {vi.auth.signIn}
          </Button>
          <Button onClick={() => { setMobileOpen(false); onOpenRegister() }}>
            {vi.landing.ctaStart}
          </Button>
        </div>
      </div>
    </header>
  )
}
