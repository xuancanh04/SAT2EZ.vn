import type { CSSProperties, ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { useInView } from '@/hooks/useInView'

type RevealVariant = 'up' | 'left' | 'right' | 'scale' | 'fade'

interface LandingRevealProps {
  children: ReactNode
  className?: string
  delay?: number
  variant?: RevealVariant
  as?: 'div' | 'section' | 'li' | 'article'
  immediate?: boolean
}

const variantClass: Record<RevealVariant, string> = {
  up: 'landing-reveal-up',
  left: 'landing-reveal-left',
  right: 'landing-reveal-right',
  scale: 'landing-reveal-scale',
  fade: 'landing-reveal-fade',
}

export function LandingReveal({
  children,
  className,
  delay = 0,
  variant = 'up',
  as: Tag = 'div',
  immediate = false,
}: LandingRevealProps) {
  const { ref, inView } = useInView<HTMLDivElement>()
  const visible = immediate || inView

  return (
    <Tag
      ref={ref as never}
      className={cn('landing-reveal', variantClass[variant], visible && 'landing-reveal-visible', className)}
      style={{ '--reveal-delay': `${delay}ms` } as CSSProperties}
    >
      {children}
    </Tag>
  )
}
