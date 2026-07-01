import { useState } from 'react'
import {
  BookOpen,
  Calendar,
  CheckCircle2,
  GraduationCap,
  Monitor,
  Sparkles,
  UserRound,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { LandingReveal } from '@/components/landing/LandingReveal'
import { vi } from '@/locales/vi'

type CourseTab = 'math' | 'verbal'
type CourseVariant = 'beginner' | 'runner'

interface LandingCoursesProps {
  onRegister: () => void
}

interface CourseCardProps {
  name: string
  target: string
  prices: readonly string[]
  features: readonly string[]
  variant: CourseVariant
  onRegister: () => void
}

const courseThemes: Record<
  CourseVariant,
  {
    stripe: string
    headerBg: string
    levelBadge: string
    priceBg: string
    priceText: string
    glow: string
    icon: LucideIcon
    iconWrap: string
    iconColor: string
  }
> = {
  beginner: {
    stripe: 'from-sky-500 via-blue-500 to-indigo-400',
    headerBg: 'bg-gradient-to-br from-sky-500/12 via-blue-500/8 to-transparent',
    levelBadge: 'bg-sky-500/15 text-sky-700 ring-sky-500/25',
    priceBg: 'bg-sky-500/8 ring-sky-500/15',
    priceText: 'text-sky-700',
    glow: 'hover:shadow-sky-500/12',
    icon: BookOpen,
    iconWrap: 'bg-sky-500/12 ring-sky-500/20',
    iconColor: 'text-sky-600',
  },
  runner: {
    stripe: 'from-violet-500 via-purple-500 to-fuchsia-400',
    headerBg: 'bg-gradient-to-br from-violet-500/12 via-purple-500/8 to-transparent',
    levelBadge: 'bg-violet-500/15 text-violet-700 ring-violet-500/25',
    priceBg: 'bg-violet-500/8 ring-violet-500/15',
    priceText: 'text-violet-700',
    glow: 'hover:shadow-violet-500/12',
    icon: GraduationCap,
    iconWrap: 'bg-violet-500/12 ring-violet-500/20',
    iconColor: 'text-violet-600',
  },
}

function CourseCard({ name, target, prices, features, variant, onRegister }: CourseCardProps) {
  const theme = courseThemes[variant]
  const Icon = theme.icon
  const maxStudents = vi.landing.courses.maxStudents
  const listFeatures = features.filter((f) => f !== maxStudents)

  return (
    <div
      className={cn(
        'group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/50 bg-card/95 shadow-sm backdrop-blur-sm transition-all duration-300',
        'hover:-translate-y-0.5 hover:border-primary/20 hover:shadow-lg',
        theme.glow,
      )}
    >
      <div className={cn('absolute inset-x-0 top-0 h-1 bg-gradient-to-r opacity-90', theme.stripe)} aria-hidden />

      <div className={cn('border-b border-border/50 px-6 py-5', theme.headerBg)}>
        <div className="flex items-start justify-between gap-3">
          <div>
            <span
              className={cn(
                'inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ring-1',
                theme.levelBadge,
              )}
            >
              {variant === 'beginner' ? 'Beginner' : 'Runner'}
            </span>
            <h3 className="mt-2 text-xl font-bold">{name}</h3>
            <p className="mt-1 text-sm font-medium text-muted-foreground">{target}</p>
          </div>
          <span className={cn('inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1', theme.iconWrap)}>
            <Icon className={cn('h-5 w-5', theme.iconColor)} aria-hidden />
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="mb-4 inline-flex w-fit items-center gap-2 rounded-full bg-muted/60 px-3 py-1.5 text-sm text-muted-foreground">
          <Monitor className="h-3.5 w-3.5 shrink-0 text-primary" />
          {vi.landing.courses.formatLabel}:{' '}
          <span className="font-semibold text-foreground">{vi.landing.courses.formatOnline}</span>
        </div>

        <div className="mb-5 space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {vi.landing.courses.tuitionLabel}
          </p>
          {prices.map((price) => (
            <div key={price} className={cn('rounded-xl px-4 py-3 ring-1', theme.priceBg)}>
              <p className={cn('text-2xl font-bold tracking-tight sm:text-[1.65rem]', theme.priceText)}>
                {price}
                <span className="ml-1.5 text-sm font-normal text-muted-foreground">
                  {vi.landing.courses.perPerson}
                </span>
              </p>
            </div>
          ))}
        </div>

        <ul className="mb-5 flex-1 space-y-2.5">
          {listFeatures.map((feature) => (
            <li key={feature} className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground">
              <CheckCircle2 className={cn('mt-0.5 h-4 w-4 shrink-0', theme.iconColor)} />
              {feature}
            </li>
          ))}
        </ul>

        <div className="inline-flex w-fit items-center gap-2 rounded-full bg-primary/8 px-3 py-1.5 text-xs font-medium text-primary ring-1 ring-primary/15">
          <Users className="h-3.5 w-3.5" />
          {maxStudents}
        </div>

        <Button className="mt-5 w-full rounded-full font-semibold shadow-sm" onClick={onRegister}>
          {vi.landing.ctaStart}
        </Button>
      </div>
    </div>
  )
}

export function LandingCourses({ onRegister }: LandingCoursesProps) {
  const [tab, setTab] = useState<CourseTab>('math')
  const c = vi.landing.courses

  return (
    <section id="courses" className="landing-courses-section relative py-16 sm:py-20">
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <LandingReveal className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary">
            <Sparkles className="h-3.5 w-3.5" />
            Khoá Học SAT
          </span>
          <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">{c.title}</h2>
          <p className="mx-auto mt-3 max-w-2xl text-muted-foreground">{c.subtitle}</p>
        </LandingReveal>

        <LandingReveal delay={80}>
        <div className="mx-auto mt-8 flex max-w-2xl items-start gap-3 rounded-2xl border border-amber-500/20 bg-gradient-to-r from-amber-500/10 via-orange-500/8 to-transparent px-4 py-3.5 text-sm shadow-sm ring-1 ring-amber-500/10 sm:px-5">
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-500/15 text-amber-600 ring-1 ring-amber-500/20">
            <Calendar className="h-4 w-4" />
          </span>
          <p className="pt-1 font-medium leading-relaxed text-foreground/90">{c.announcement}</p>
        </div>
        </LandingReveal>

        <LandingReveal delay={120}>
        <div className="mx-auto mt-8 flex w-full max-w-md rounded-full border border-primary/15 bg-primary/5 p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setTab('math')}
            className={cn(
              'flex-1 rounded-full px-4 py-2.5 text-sm font-semibold transition-all duration-200',
              tab === 'math'
                ? 'bg-primary text-primary-foreground shadow-md'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {c.tabMath}
          </button>
          <button
            type="button"
            onClick={() => setTab('verbal')}
            className={cn(
              'flex-1 rounded-full px-4 py-2.5 text-sm font-semibold transition-all duration-200',
              tab === 'verbal'
                ? 'bg-primary text-primary-foreground shadow-md'
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {c.tabVerbal}
          </button>
        </div>
        </LandingReveal>

        <LandingReveal delay={160}>
        {tab === 'math' ? (
          <div className="mt-10 space-y-6">
            <div className="grid gap-6 lg:grid-cols-2">
              <CourseCard {...c.math.beginner} variant="beginner" onRegister={onRegister} />
              <CourseCard {...c.math.runner} variant="runner" onRegister={onRegister} />
            </div>

            <div className="group relative overflow-hidden rounded-2xl border border-border/50 bg-card/95 shadow-sm transition-shadow hover:shadow-lg">
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-amber-500 via-orange-400 to-yellow-300 opacity-90" aria-hidden />
              <div className="border-b border-border/50 bg-gradient-to-br from-amber-500/10 via-orange-500/6 to-transparent px-6 py-5">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/12 ring-1 ring-amber-500/20">
                    <UserRound className="h-5 w-5 text-amber-600" />
                  </span>
                  <div>
                    <h3 className="text-xl font-bold">{c.oneOnOneTitle}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{c.oneOnOneSubtitle}</p>
                  </div>
                </div>
              </div>
              <div className="grid gap-6 p-6 lg:grid-cols-2">
                <div className="space-y-3">
                  {c.math.oneOnOne.prices.map(({ level, price }) => (
                    <div
                      key={level}
                      className="rounded-xl border border-amber-500/15 bg-amber-500/6 px-4 py-3.5 ring-1 ring-amber-500/10 transition-colors hover:bg-amber-500/10"
                    >
                      <p className="text-xs font-bold uppercase tracking-wider text-amber-700">{level}</p>
                      <p className="mt-1.5 text-lg font-bold text-foreground">
                        {price}
                        <span className="ml-1 text-sm font-normal text-muted-foreground">{c.perPerson}</span>
                      </p>
                    </div>
                  ))}
                </div>
                <div>
                  <ul className="space-y-2.5">
                    {c.math.oneOnOne.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-2.5 text-sm leading-relaxed text-muted-foreground">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button className="mt-6 rounded-full font-semibold" onClick={onRegister}>
                    {vi.landing.ctaStart}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <CourseCard {...c.verbal.beginner} variant="beginner" onRegister={onRegister} />
            <CourseCard {...c.verbal.runner} variant="runner" onRegister={onRegister} />
          </div>
        )}
        </LandingReveal>
      </div>
    </section>
  )
}
