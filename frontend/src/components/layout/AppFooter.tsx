import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Mail, Shield } from 'lucide-react'
import { BrandLogo } from '@/components/layout/BrandLogo'
import { cn } from '@/lib/utils'
import { vi } from '@/locales/vi'

const practiceLinks = [
  { to: '/categories', label: vi.nav.categories },
  { to: '/practice', label: vi.nav.practice },
  { to: '/mock-tests', label: vi.nav.mockTests },
] as const

const accountLinks = [
  { to: '/profile', label: vi.nav.profile },
  { to: '/settings', label: vi.nav.settings },
  { to: '/notifications', label: vi.nav.notifications },
] as const

interface AppFooterProps {
  variant?: 'full' | 'compact' | 'minimal'
  className?: string
  /** When true, protected routes link to login modal instead */
  guestMode?: boolean
}

const footerLinkClass =
  'text-sm text-footer-muted transition-colors hover:text-footer-foreground'

function FooterLink({ to, guestMode, children }: { to: string; guestMode?: boolean; children: ReactNode }) {
  const href = guestMode ? '/?auth=login' : to
  return (
    <Link to={href} className={footerLinkClass}>
      {children}
    </Link>
  )
}

export function AppFooter({ variant = 'full', className, guestMode = false }: AppFooterProps) {
  const year = new Date().getFullYear()

  if (variant === 'minimal') {
    return (
      <footer className={cn('footer-compact-surface px-4 py-3 text-center', className)}>
        <p className="text-xs text-footer-muted">
          &copy; {year} {vi.app.name}. {vi.footer.rights}
        </p>
      </footer>
    )
  }

  if (variant === 'compact') {
    return (
      <footer className={cn('footer-compact-surface shrink-0', className)}>
        <div className="mx-auto flex max-w-md flex-col items-center gap-2 px-4 py-4 text-center">
          <p className="text-xs text-footer-muted">
            &copy; {year} {vi.app.name} · {vi.footer.version}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs">
            <FooterLink to="/settings" guestMode={guestMode}>
              {vi.footer.help}
            </FooterLink>
            <span className="text-footer-border">|</span>
            <a href="mailto:support@sat2ez.com" className={footerLinkClass}>
              {vi.footer.contact}
            </a>
          </div>
        </div>
      </footer>
    )
  }

  return (
    <footer className={cn('footer-surface w-full shrink-0', className)}>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-5 md:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <BrandLogo linkTo="/" size="lg" variant="inverse" />
            <p className="max-w-xs text-sm leading-relaxed text-footer-muted">
              <span className="block font-medium text-footer-foreground/90">{vi.app.tagline}</span>
              <span className="mt-1 block">{vi.footer.description}</span>
            </p>
          </div>

          <div className="border-t border-footer-border pt-6 sm:border-t-0 sm:pt-0 lg:border-l lg:pl-8 lg:pt-0">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-footer-foreground">
              {vi.footer.practice}
            </h3>
            <ul className="space-y-2.5">
              {practiceLinks.map((link) => (
                <li key={link.to}>
                  <FooterLink to={link.to} guestMode={guestMode}>
                    {link.label}
                  </FooterLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-footer-border pt-6 sm:border-t-0 sm:pt-0 lg:border-l lg:pl-8 lg:pt-0">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-footer-foreground">
              {vi.footer.account}
            </h3>
            <ul className="space-y-2.5">
              {accountLinks.map((link) => (
                <li key={link.to}>
                  <FooterLink to={link.to} guestMode={guestMode}>
                    {link.label}
                  </FooterLink>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-footer-border pt-6 sm:border-t-0 sm:pt-0 lg:border-l lg:pl-8 lg:pt-0">
            <h3 className="mb-4 text-xs font-bold uppercase tracking-wider text-footer-foreground">
              {vi.footer.support}
            </h3>
            <ul className="space-y-2.5">
              <li>
                <a
                  href="mailto:support@sat2ez.com"
                  className={cn('inline-flex items-center gap-2', footerLinkClass)}
                >
                  <Mail className="h-3.5 w-3.5" />
                  support@sat2ez.com
                </a>
              </li>
              <li>
                <FooterLink to="/settings" guestMode={guestMode}>
                  <span className="inline-flex items-center gap-2">
                    <Shield className="h-3.5 w-3.5" />
                    {vi.footer.privacy}
                  </span>
                </FooterLink>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-footer-border pt-6 sm:flex-row">
          <p className="text-sm text-footer-muted">
            &copy; {year} {vi.app.name}. {vi.footer.rights}
          </p>
          <p className="text-xs text-footer-muted/80">
            {vi.footer.version} · {vi.footer.builtFor}
          </p>
        </div>
      </div>
    </footer>
  )
}
