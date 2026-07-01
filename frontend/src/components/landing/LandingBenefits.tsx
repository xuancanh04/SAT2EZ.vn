import {
  BookOpenCheck,
  Calculator,
  Flame,
  LineChart,
  Route,
  Timer,
  type LucideIcon,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { LandingReveal } from '@/components/landing/LandingReveal'
import { vi } from '@/locales/vi'

const benefitAccents: {
  icon: LucideIcon
  stripe: string
  iconWrap: string
  iconColor: string
  cardGlow: string
}[] = [
  {
    icon: Route,
    stripe: 'from-indigo-500 via-violet-400 to-indigo-300',
    iconWrap: 'bg-indigo-500/12 ring-indigo-500/20',
    iconColor: 'text-indigo-600',
    cardGlow: 'group-hover:shadow-indigo-500/10',
  },
  {
    icon: BookOpenCheck,
    stripe: 'from-violet-500 via-purple-400 to-fuchsia-300',
    iconWrap: 'bg-violet-500/12 ring-violet-500/20',
    iconColor: 'text-violet-600',
    cardGlow: 'group-hover:shadow-violet-500/10',
  },
  {
    icon: Timer,
    stripe: 'from-blue-500 via-sky-400 to-cyan-300',
    iconWrap: 'bg-blue-500/12 ring-blue-500/20',
    iconColor: 'text-blue-600',
    cardGlow: 'group-hover:shadow-blue-500/10',
  },
  {
    icon: Calculator,
    stripe: 'from-teal-500 via-emerald-400 to-green-300',
    iconWrap: 'bg-teal-500/12 ring-teal-500/20',
    iconColor: 'text-teal-600',
    cardGlow: 'group-hover:shadow-teal-500/10',
  },
  {
    icon: Flame,
    stripe: 'from-amber-500 via-orange-400 to-yellow-300',
    iconWrap: 'bg-amber-500/12 ring-amber-500/20',
    iconColor: 'text-amber-600',
    cardGlow: 'group-hover:shadow-amber-500/10',
  },
  {
    icon: LineChart,
    stripe: 'from-primary via-indigo-400 to-violet-300',
    iconWrap: 'bg-primary/12 ring-primary/20',
    iconColor: 'text-primary',
    cardGlow: 'group-hover:shadow-primary/10',
  },
]

export function LandingBenefits() {
  return (
    <section className="landing-benefits-section relative py-16 sm:py-20">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <LandingReveal className="text-center">
          <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary">
            SAT2EZ
          </span>
          <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">{vi.landing.solutionTitle}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">{vi.landing.solutionDesc}</p>
        </LandingReveal>

        <div className="mt-10 grid gap-4 sm:mt-14 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          {vi.landing.benefits.map((benefit, index) => {
            const accent = benefitAccents[index] ?? benefitAccents[0]
            const Icon = accent.icon

            return (
              <LandingReveal key={benefit.title} as="article" delay={index * 70} variant="scale">
              <div
                className={cn(
                  'group relative h-full overflow-hidden rounded-2xl border border-border/50 bg-card/90 p-5 shadow-sm backdrop-blur-sm transition-all duration-300',
                  'hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-lg',
                  accent.cardGlow,
                )}
              >
                <div
                  className={cn('absolute inset-x-0 top-0 h-1 bg-gradient-to-r opacity-80', accent.stripe)}
                  aria-hidden
                />
                <div
                  className="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br from-primary/8 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  aria-hidden
                />

                <div className="flex items-start gap-3">
                  <span
                    className={cn(
                      'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1',
                      accent.iconWrap,
                    )}
                  >
                    <Icon className={cn('h-5 w-5', accent.iconColor)} aria-hidden />
                  </span>
                  <span className="mt-1 text-xs font-bold tabular-nums text-muted-foreground/60">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>

                <h3 className="mt-4 font-semibold leading-snug">{benefit.title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{benefit.desc}</p>
              </div>
              </LandingReveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
