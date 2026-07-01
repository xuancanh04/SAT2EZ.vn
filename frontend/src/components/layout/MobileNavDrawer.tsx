import { useEffect } from 'react'
import { X } from 'lucide-react'
import { BrandLogo } from '@/components/layout/BrandLogo'
import { NavItemsList } from '@/components/layout/NavItems'
import { AdminNavItemsList } from '@/components/layout/AdminNavItems'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { vi } from '@/locales/vi'

interface MobileNavDrawerProps {
  open: boolean
  onClose: () => void
  variant?: 'student' | 'admin'
}

export function MobileNavDrawer({ open, onClose, variant = 'student' }: MobileNavDrawerProps) {
  useEffect(() => {
    if (!open) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-50 bg-black/50 transition-opacity md:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        onClick={onClose}
        aria-hidden={!open}
      />
      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-50 flex w-[min(100vw-3rem,18rem)] flex-col border-r bg-sidebar shadow-xl transition-transform duration-300 ease-out md:hidden',
          'pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]',
          open ? 'translate-x-0' : '-translate-x-full',
        )}
        aria-hidden={!open}
        aria-label={vi.nav.openMenu}
        style={{ pointerEvents: open ? 'auto' : 'none' }}
      >
        <div className="flex h-[4.25rem] shrink-0 items-center justify-between border-b border-sidebar-border px-4">
          <BrandLogo linkTo={variant === 'admin' ? '/admin' : '/dashboard'} size="md" />
          <Button variant="ghost" size="icon" onClick={onClose} aria-label={vi.common.cancel}>
            <X className="h-5 w-5" />
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto px-3 py-4">
          {variant === 'admin' ? (
            <AdminNavItemsList onNavigate={onClose} />
          ) : (
            <NavItemsList onNavigate={onClose} />
          )}
        </div>
        <div className="border-t border-sidebar-border px-4 py-3">
          <p className="text-[11px] text-muted-foreground">{vi.footer.version}</p>
        </div>
      </aside>
    </>
  )
}
