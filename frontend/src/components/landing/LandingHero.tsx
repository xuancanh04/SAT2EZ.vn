import { ArrowRight, Award } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { LandingReveal } from '@/components/landing/LandingReveal'
import { LANDING_HERO_IMAGE } from '@/lib/brand'
import { vi } from '@/locales/vi'

interface LandingHeroProps {
  onRegister: () => void
  onLogin: () => void
}

export function LandingHero({ onRegister, onLogin }: LandingHeroProps) {
  return (
    <section className="landing-hero">
      <div className="mx-auto grid max-w-7xl lg:grid-cols-[1.08fr_0.92fr] lg:items-stretch">
        <LandingReveal immediate variant="left" className="landing-hero-content flex flex-col justify-center px-4 py-12 sm:px-8 sm:py-14 lg:px-10 lg:py-16 xl:px-12">
          <span className="inline-flex w-fit items-center rounded-full bg-primary/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-primary sm:text-sm">
            {vi.landing.heroBadge}
          </span>

          <h1 className="mt-6 max-w-2xl space-y-3 sm:space-y-4">
            <span className="block text-2xl font-medium leading-relaxed text-muted-foreground sm:text-[1.65rem]">
              {vi.landing.heroLine1}
            </span>
            <span className="block text-[1.85rem] font-bold leading-snug text-foreground sm:text-4xl sm:leading-tight lg:text-[2.65rem]">
              {vi.landing.heroLine2}
            </span>
            <span className="block text-[2.25rem] font-extrabold leading-tight tracking-wide text-primary sm:text-[2.75rem] sm:leading-snug lg:text-5xl">
              {vi.landing.heroLine3}
            </span>
          </h1>

          <p className="mt-7 max-w-xl text-lg font-medium leading-relaxed text-foreground/80 sm:mt-8 sm:text-xl sm:leading-relaxed">
            {vi.landing.heroSubtitle}
          </p>

          <div className="mt-6 flex items-start gap-2.5 rounded-xl bg-primary/[0.06] px-4 py-3.5 text-sm text-muted-foreground ring-1 ring-primary/10 sm:text-base">
            <Award className="mt-0.5 h-4 w-4 shrink-0 text-primary sm:h-5 sm:w-5" />
            <span>{vi.landing.heroPartner}</span>
          </div>

          <div className="mt-9 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
            <Button size="lg" className="h-12 rounded-full px-8 text-base font-semibold" onClick={onRegister}>
              {vi.landing.ctaStart}
              <ArrowRight className="size-4" />
            </Button>
            <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground sm:text-base">
              <span>{vi.landing.ctaHasAccount}</span>
              <Button size="sm" variant="outline" className="rounded-full px-5 font-semibold" onClick={onLogin}>
                {vi.auth.signIn}
              </Button>
            </div>
          </div>
        </LandingReveal>

        <LandingReveal immediate variant="right" delay={120} className="landing-hero-visual relative flex items-end justify-center">
          <div className="landing-hero-photo-wrap landing-hero-float">
            <img
              src={LANDING_HERO_IMAGE}
              alt={vi.landing.heroImageAlt}
              className="landing-hero-photo w-[88%] max-w-[440px] sm:max-w-[480px] lg:w-[94%] lg:max-w-[520px]"
              loading="eager"
              fetchPriority="high"
            />
          </div>
        </LandingReveal>
      </div>
    </section>
  )
}
