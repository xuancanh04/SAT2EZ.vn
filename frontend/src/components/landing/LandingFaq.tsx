import { useState } from 'react'
import { ChevronDown, HelpCircle, MessageCircleQuestion } from 'lucide-react'
import { cn } from '@/lib/utils'
import { LandingReveal } from '@/components/landing/LandingReveal'
import { vi } from '@/locales/vi'

const faqAccents = [
  'border-l-sky-500 bg-sky-500/5',
  'border-l-violet-500 bg-violet-500/5',
  'border-l-indigo-500 bg-indigo-500/5',
  'border-l-teal-500 bg-teal-500/5',
  'border-l-amber-500 bg-amber-500/5',
] as const

export function LandingFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <section className="landing-faq-section py-16 sm:py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <LandingReveal className="text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold tracking-wide text-primary">
            <MessageCircleQuestion className="h-3.5 w-3.5" />
            Hỗ Trợ
          </span>
          <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">{vi.landing.faqTitle}</h2>
          <p className="mt-2 text-muted-foreground">{vi.landing.faqSubtitle}</p>
        </LandingReveal>

        <div className="mt-10 space-y-3">
          {vi.landing.faqs.map((faq, index) => {
            const isOpen = openIndex === index
            const accent = faqAccents[index % faqAccents.length]

            return (
              <LandingReveal key={faq.q} delay={index * 60}>
              <div
                className={cn(
                  'overflow-hidden rounded-2xl border border-border/50 bg-card/90 shadow-sm backdrop-blur-sm transition-all duration-300',
                  isOpen && 'border-primary/20 shadow-md ring-1 ring-primary/10',
                )}
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : index)}
                  className={cn(
                    'flex w-full items-start gap-3 border-l-4 px-4 py-4 text-left transition-colors duration-300 sm:px-5 sm:py-4',
                    isOpen ? accent : 'border-l-transparent hover:bg-muted/40',
                  )}
                >
                  <span
                    className={cn(
                      'mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors duration-300',
                      isOpen ? 'bg-primary/15 text-primary' : 'bg-muted text-muted-foreground',
                    )}
                  >
                    <HelpCircle className="h-4 w-4" />
                  </span>
                  <span className="flex min-w-0 flex-1 items-center justify-between gap-3">
                    <span className={cn('text-sm font-semibold sm:text-base', isOpen && 'text-foreground')}>
                      {faq.q}
                    </span>
                    <ChevronDown
                      className={cn(
                        'h-4 w-4 shrink-0 transition-all duration-300',
                        isOpen ? 'rotate-180 text-primary' : 'text-muted-foreground',
                      )}
                    />
                  </span>
                </button>

                <div
                  className={cn(
                    'grid transition-all duration-300 ease-in-out',
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0',
                  )}
                >
                  <div className="overflow-hidden">
                    <p className="border-t border-border/40 px-4 pb-4 pl-[3.25rem] pr-5 pt-3 text-sm leading-relaxed text-muted-foreground sm:px-5 sm:pl-[3.75rem]">
                      {faq.a}
                    </p>
                  </div>
                </div>
              </div>
              </LandingReveal>
            )
          })}
        </div>
      </div>
    </section>
  )
}
