import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  BookOpen,
  CheckCircle2,
  GraduationCap,
  LineChart,
  Timer,
  Users,
} from 'lucide-react'
import { LandingNavbar } from '@/components/landing/LandingNavbar'
import { LandingHero } from '@/components/landing/LandingHero'
import { LandingBenefits } from '@/components/landing/LandingBenefits'
import { LandingCourses } from '@/components/landing/LandingCourses'
import { LandingSocialProof } from '@/components/landing/LandingSocialProof'
import { LandingFaq } from '@/components/landing/LandingFaq'
import { LandingBackToTop } from '@/components/landing/LandingBackToTop'
import { LandingReveal } from '@/components/landing/LandingReveal'
import {
  AnalyticsPreview,
  MockTestPreview,
  PracticePreview,
} from '@/components/landing/showcase/ProductShowcase'
import { AppFooter } from '@/components/layout/AppFooter'
import { AuthDialog, type AuthView } from '@/components/auth/AuthDialog'
import { cn } from '@/lib/utils'
import { vi } from '@/locales/vi'

const features = [
  {
    icon: BookOpen,
    preview: PracticePreview,
    title: vi.landing.feature1Title,
    desc: vi.landing.feature1Desc,
  },
  {
    icon: Timer,
    preview: MockTestPreview,
    title: vi.landing.feature2Title,
    desc: vi.landing.feature2Desc,
  },
  {
    icon: LineChart,
    preview: AnalyticsPreview,
    title: vi.landing.feature3Title,
    desc: vi.landing.feature3Desc,
  },
] as const

const stats = [
  { icon: Users, value: vi.landing.statStudents, label: vi.landing.statStudentsLabel },
  { icon: BookOpen, value: vi.landing.statQuestions, label: vi.landing.statQuestionsLabel },
  { icon: GraduationCap, value: vi.landing.statScore, label: vi.landing.statScoreLabel },
] as const

export default function LandingPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [authOpen, setAuthOpen] = useState(false)
  const [authView, setAuthView] = useState<AuthView>('login')

  const openAuth = (view: AuthView = 'login') => {
    setAuthView(view)
    setAuthOpen(true)
    setSearchParams({ auth: view }, { replace: true })
  }

  useEffect(() => {
    const auth = searchParams.get('auth')
    if (auth === 'login' || auth === 'register') {
      setAuthView(auth)
      setAuthOpen(true)
    }
  }, [searchParams])

  const handleAuthOpenChange = (open: boolean) => {
    setAuthOpen(open)
    if (!open && searchParams.has('auth')) {
      setSearchParams({}, { replace: true })
    }
  }

  return (
    <div className="flex min-h-svh flex-col">
      <LandingNavbar onOpenLogin={() => openAuth('login')} onOpenRegister={() => openAuth('register')} />

      <main className="flex-1">
        <div className="landing-intro-flow">
          <LandingHero onRegister={() => openAuth('register')} onLogin={() => openAuth('login')} />

          <section className="relative py-8 sm:py-10">
            <LandingReveal className="mx-auto max-w-7xl px-4 text-center sm:px-6 lg:px-8">
              <h2 className="text-xl font-bold tracking-tight sm:text-2xl">{vi.landing.heroTagline}</h2>
              <ul className="mx-auto mt-6 flex max-w-2xl flex-col gap-2.5 text-left sm:mx-auto sm:items-center">
                {vi.landing.heroHighlights.map((item, index) => (
                  <LandingReveal key={item} as="li" delay={index * 60} variant="fade" className="flex w-full items-start gap-2.5 text-sm text-muted-foreground sm:max-w-md">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    {item}
                  </LandingReveal>
                ))}
              </ul>
            </LandingReveal>
          </section>
        </div>

        <LandingBenefits />
        <LandingCourses onRegister={() => openAuth('register')} />
        <LandingSocialProof onRegister={() => openAuth('register')} />

        <section className="border-b border-border/60 bg-background py-10 sm:py-12">
          <div className="mx-auto grid max-w-7xl gap-4 px-4 sm:grid-cols-3 sm:px-6 lg:px-8">
            {stats.map(({ icon: Icon, value, label }, index) => (
              <LandingReveal key={label} delay={index * 80} variant="up">
                <div className="landing-stat-card flex items-center gap-4 rounded-xl border border-border/60 bg-card p-5">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xl font-bold">{value}</p>
                    <p className="text-sm text-muted-foreground">{label}</p>
                  </div>
                </div>
              </LandingReveal>
            ))}
          </div>
        </section>

        <section id="features" className="bg-muted/30 py-16 sm:py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <LandingReveal className="mx-auto max-w-2xl text-center">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">{vi.landing.featuresTitle}</h2>
              <p className="mt-2 text-muted-foreground">{vi.landing.featuresDesc}</p>
            </LandingReveal>

            <div className="mt-12 space-y-16 sm:space-y-20">
              {features.map(({ icon: Icon, preview: Preview, title, desc }, index) => {
                const reversed = index % 2 === 1
                return (
                  <LandingReveal
                    key={title}
                    delay={index * 100}
                    variant={reversed ? 'right' : 'left'}
                    className={cn(
                      'grid items-center gap-8 lg:grid-cols-2 lg:gap-12',
                      reversed && 'lg:[&>*:first-child]:order-2',
                    )}
                  >
                    <Preview />
                    <div>
                      <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="text-xl font-bold">{title}</h3>
                      <p className="mt-2 text-base leading-relaxed text-muted-foreground">{desc}</p>
                    </div>
                  </LandingReveal>
                )
              })}
            </div>
          </div>
        </section>

        <LandingFaq />
      </main>

      <AppFooter className="w-full" guestMode />
      <LandingBackToTop />
      <AuthDialog open={authOpen} onOpenChange={handleAuthOpenChange} defaultView={authView} />
    </div>
  )
}
