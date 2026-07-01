import { Link } from 'react-router-dom'
import { BRAND_LOGO_ALT, BRAND_LOGO_SRC } from '@/lib/brand'
import { cn } from '@/lib/utils'
import { vi } from '@/locales/vi'

interface BrandLogoProps {
  className?: string
  showTagline?: boolean
  taglinePlacement?: 'beside' | 'below'
  linkTo?: string
  variant?: 'default' | 'inverse'
  size?: 'sm' | 'md' | 'lg' | 'xl'
}

const imageSize = {
  sm: 'h-11 w-auto max-w-[min(100%,11rem)]',
  md: 'h-14 w-auto max-w-[min(100%,13rem)]',
  lg: 'h-[4.25rem] w-auto max-w-[min(100%,15rem)]',
  xl: 'h-20 w-auto max-w-[min(100%,17rem)]',
} as const

export function BrandLogo({
  className,
  showTagline = false,
  taglinePlacement = 'beside',
  linkTo = '/dashboard',
  variant = 'default',
  size = 'md',
}: BrandLogoProps) {
  const taglineClass =
    variant === 'inverse' ? 'text-footer-muted' : 'text-muted-foreground'

  const logoImage = (
    <div
      className={cn(
        'inline-flex shrink-0 items-center',
        variant === 'inverse' && 'rounded-lg bg-white px-3 py-2 shadow-sm',
      )}
    >
      <img
        src={BRAND_LOGO_SRC}
        alt={BRAND_LOGO_ALT}
        className={cn('block object-contain object-left', imageSize[size])}
        decoding="async"
      />
    </div>
  )

  const tagline =
    showTagline &&
    (taglinePlacement === 'beside' ? (
      <p
        className={cn(
          'hidden max-w-[10rem] border-l pl-3 text-xs leading-snug sm:block',
          variant === 'inverse' ? 'border-footer-border' : 'border-border/60',
          taglineClass,
        )}
      >
        {vi.app.tagline}
      </p>
    ) : (
      <p className={cn('max-w-[15rem] text-xs leading-snug', taglineClass)}>{vi.app.tagline}</p>
    ))

  const content = (
    <div
      className={cn(
        'inline-flex min-w-0 max-w-full',
        showTagline && taglinePlacement === 'beside' ? 'items-center gap-3' : 'flex-col gap-2',
        className,
      )}
    >
      {logoImage}
      {tagline}
    </div>
  )

  if (linkTo) {
    return (
      <Link
        to={linkTo}
        className="inline-flex max-w-full rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {content}
      </Link>
    )
  }

  return content
}
