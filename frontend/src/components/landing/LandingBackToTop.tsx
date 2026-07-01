import { useEffect, useState } from 'react'
import { ArrowUp } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { vi } from '@/locales/vi'

const SHOW_AFTER_PX = 480

export function LandingBackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > SHOW_AFTER_PX)
    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <div
      className={cn(
        'pointer-events-none fixed bottom-0 right-0 z-40 p-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] pr-[max(1.25rem,env(safe-area-inset-right))] transition-all duration-300 sm:p-6',
        visible ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0',
      )}
    >
      <Button
        type="button"
        size="lg"
        className="pointer-events-auto h-12 w-12 rounded-full p-0 shadow-lg shadow-primary/20 sm:w-auto sm:gap-2 sm:px-6"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        aria-label={vi.landing.backToTop}
      >
        <ArrowUp className="h-5 w-5" />
        <span className="hidden sm:inline">{vi.landing.backToTop}</span>
      </Button>
    </div>
  )
}
