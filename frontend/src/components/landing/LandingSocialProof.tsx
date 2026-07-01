import { useCallback, useEffect, useRef, useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, Quote } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { LandingReveal } from '@/components/landing/LandingReveal'
import { vi } from '@/locales/vi'

interface LandingSocialProofProps {
  onRegister: () => void
}

function getInitials(name: string) {
  return name
    .split(/\s+/)
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}

function useCardsPerView() {
  const [perView, setPerView] = useState(1)

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)')
    const update = () => setPerView(mq.matches ? 2 : 1)
    update()
    mq.addEventListener('change', update)
    return () => mq.removeEventListener('change', update)
  }, [])

  return perView
}

export function LandingSocialProof({ onRegister }: LandingSocialProofProps) {
  const items = vi.landing.testimonials
  const perView = useCardsPerView()
  const maxIndex = Math.max(items.length - perView, 0)
  const [index, setIndex] = useState(0)
  const directionRef = useRef<1 | -1>(1)

  const goTo = useCallback(
    (next: number) => {
      setIndex(Math.max(0, Math.min(next, maxIndex)))
    },
    [maxIndex],
  )

  const goPrev = () => {
    directionRef.current = -1
    goTo(index <= 0 ? maxIndex : index - 1)
  }

  const goNext = () => {
    directionRef.current = 1
    goTo(index >= maxIndex ? 0 : index + 1)
  }

  useEffect(() => {
    if (maxIndex === 0) return

    const timer = window.setInterval(() => {
      setIndex((current) => {
        const direction = directionRef.current

        if (direction === 1 && current >= maxIndex) {
          directionRef.current = -1
          return Math.max(current - 1, 0)
        }

        if (direction === -1 && current <= 0) {
          directionRef.current = 1
          return Math.min(current + 1, maxIndex)
        }

        return current + direction
      })
    }, 4500)

    return () => window.clearInterval(timer)
  }, [maxIndex])

  useEffect(() => {
    if (index > maxIndex) setIndex(maxIndex)
  }, [index, maxIndex])

  const dotCount = maxIndex + 1

  return (
    <section className="landing-social-proof overflow-hidden py-14 sm:py-16 lg:py-20">
      <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:gap-12 lg:px-8">
        {/* Cột trái — số liệu & CTA */}
        <LandingReveal variant="left" className="text-center lg:text-left">
          <p className="text-4xl font-bold tracking-tight text-primary sm:text-5xl lg:text-[3.25rem] lg:leading-none">
            {vi.landing.trustCount}
          </p>
          <p className="mt-3 text-base text-muted-foreground sm:text-lg">{vi.landing.trustLabel}</p>
          <p className="mx-auto mt-4 max-w-md text-sm font-semibold uppercase tracking-wide text-violet-600/90 sm:text-base lg:mx-0">
            {vi.landing.trustTitle}
          </p>
          <Button
            size="lg"
            className="mt-8 h-12 rounded-full bg-gradient-to-r from-primary to-indigo-600 px-7 text-base font-semibold shadow-md hover:from-primary/95 hover:to-indigo-600/95"
            onClick={onRegister}
          >
            {vi.landing.ctaStart}
            <span className="ml-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/20">
              <ArrowRight className="h-4 w-4" />
            </span>
          </Button>
        </LandingReveal>

        {/* Cột phải — carousel đánh giá */}
        <LandingReveal variant="right" delay={100} className="min-w-0">
          <p className="mb-5 text-center text-lg font-bold text-foreground lg:hidden">
            {vi.landing.testimonialsTitle}
          </p>

          <div className="overflow-hidden">
            <div
              className="flex transition-transform duration-500 ease-in-out"
              style={{ transform: `translateX(-${index * (100 / perView)}%)` }}
            >
              {items.map((item) => (
                <div
                  key={item.name}
                  className={cn('w-full shrink-0 px-1.5', perView === 2 ? 'lg:w-1/2' : 'w-full')}
                >
                  <article className="landing-testimonial-card relative flex h-full min-h-[280px] flex-col overflow-hidden rounded-2xl border border-violet-200/50 bg-gradient-to-br from-violet-50 via-violet-50/80 to-violet-100/40 shadow-sm sm:min-h-[300px]">
                    <div className="relative flex flex-1 flex-col px-5 pb-4 pt-5 sm:px-6 sm:pt-6">
                      <Quote
                        className="h-8 w-8 shrink-0 text-primary/30 sm:h-9 sm:w-9"
                        aria-hidden
                      />
                      <p className="mt-3 flex-1 text-left text-[13px] leading-relaxed text-foreground/90 sm:text-sm">
                        {item.quote}
                      </p>
                    </div>
                    <footer className="flex items-center gap-3 bg-violet-200/55 px-5 py-3.5 sm:px-6">
                      <span
                        className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white text-sm font-bold text-primary shadow-sm ring-2 ring-violet-300/50"
                        aria-hidden
                      >
                        {getInitials(item.name)}
                      </span>
                      <div className="min-w-0 text-left">
                        <p className="truncate text-sm font-bold uppercase tracking-wide text-primary">
                          {item.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground sm:text-sm">{item.role}</p>
                      </div>
                    </footer>
                  </article>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={goPrev}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-primary/70 transition-colors hover:bg-violet-100 hover:text-primary"
              aria-label="Đánh giá trước"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2">
              {Array.from({ length: dotCount }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => goTo(i)}
                  className={cn(
                    'rounded-full transition-all duration-300',
                    i === index ? 'h-2.5 w-6 bg-primary' : 'h-2 w-2 bg-primary/25 hover:bg-primary/40',
                  )}
                  aria-label={`Xem đánh giá ${i + 1}`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={goNext}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-primary/70 transition-colors hover:bg-violet-100 hover:text-primary"
              aria-label="Đánh giá tiếp"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </LandingReveal>
      </div>
    </section>
  )
}
