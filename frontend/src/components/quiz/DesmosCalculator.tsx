import { useCallback, useEffect, useRef, useState } from 'react'
import { Calculator, GripHorizontal, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { loadDesmosScript } from '@/lib/desmos'
import { cn } from '@/lib/utils'
import { vi } from '@/locales/vi'
import type { DesmosCalculatorInstance } from '@/types/desmos'

interface DesmosCalculatorProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

const PANEL_WIDTH = 420
const PANEL_HEIGHT = 520

export function DesmosCalculator({ open, onOpenChange }: DesmosCalculatorProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const calculatorRef = useRef<DesmosCalculatorInstance | null>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const dragOffset = useRef({ x: 0, y: 0 })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [initialized, setInitialized] = useState(false)
  const [position, setPosition] = useState<{ x: number; y: number } | null>(null)
  const [isDragging, setIsDragging] = useState(false)

  const initCalculator = useCallback(async () => {
    if (initialized || !containerRef.current) return

    setLoading(true)
    setError(null)

    try {
      await loadDesmosScript()
      if (!window.Desmos || !containerRef.current) {
        throw new Error(vi.quiz.calculatorError)
      }

      calculatorRef.current?.destroy()
      calculatorRef.current = window.Desmos.GraphingCalculator(containerRef.current, {
        keypad: true,
        expressions: true,
        settingsMenu: true,
        zoomButtons: true,
        expressionsTopbar: true,
        border: false,
        lockViewport: false,
        fontSize: 14,
      })
      setInitialized(true)
    } catch {
      setError(vi.quiz.calculatorError)
    } finally {
      setLoading(false)
    }
  }, [initialized])

  useEffect(() => {
    if (open && !initialized) {
      void initCalculator()
    }
  }, [open, initialized, initCalculator])

  useEffect(() => {
    if (!open || !initialized) return
    const timer = window.setTimeout(() => calculatorRef.current?.resize(), 100)
    return () => window.clearTimeout(timer)
  }, [open, initialized])

  useEffect(() => {
    return () => {
      calculatorRef.current?.destroy()
      calculatorRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!isDragging) return

    const onMove = (e: MouseEvent) => {
      const x = Math.max(8, Math.min(window.innerWidth - PANEL_WIDTH - 8, e.clientX - dragOffset.current.x))
      const y = Math.max(8, Math.min(window.innerHeight - PANEL_HEIGHT - 8, e.clientY - dragOffset.current.y))
      setPosition({ x, y })
    }

    const onUp = () => setIsDragging(false)

    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
    return () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
    }
  }, [isDragging])

  const startDrag = (e: React.MouseEvent) => {
    if (!panelRef.current) return
    const rect = panelRef.current.getBoundingClientRect()
    dragOffset.current = { x: e.clientX - rect.left, y: e.clientY - rect.top }
    setPosition({ x: rect.left, y: rect.top })
    setIsDragging(true)
  }

  if (!open && !initialized) return null

  return (
    <div
      ref={panelRef}
      className={cn(
        'fixed z-40 flex flex-col overflow-hidden rounded-xl border bg-background shadow-2xl',
        'max-md:inset-x-3 max-md:top-[max(0.75rem,env(safe-area-inset-top))] max-md:bottom-[max(0.75rem,env(safe-area-inset-bottom))]',
        !position && 'md:right-6 md:bottom-6 md:h-[520px] md:w-[420px]',
        isDragging && 'select-none',
        !open && 'pointer-events-none invisible',
      )}
      style={
        position
          ? { left: position.x, top: position.y, width: PANEL_WIDTH, height: PANEL_HEIGHT }
          : undefined
      }
      role="dialog"
      aria-label={vi.quiz.calculatorTitle}
    >
      <div
        className="flex cursor-grab items-center justify-between border-b bg-muted/50 px-3 py-2 active:cursor-grabbing max-md:cursor-default"
        onMouseDown={(e) => {
          if (window.innerWidth >= 768) startDrag(e)
        }}
      >
        <div className="flex items-center gap-2 text-sm font-medium">
          <Calculator className="h-4 w-4 text-primary" />
          {vi.quiz.calculatorTitle}
          <GripHorizontal className="hidden h-4 w-4 text-muted-foreground md:block" />
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0"
          onClick={() => onOpenChange(false)}
          aria-label={vi.quiz.closeCalculator}
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="relative min-h-0 flex-1">
        {loading && (
          <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/80 text-sm text-muted-foreground">
            {vi.quiz.calculatorLoading}
          </div>
        )}
        {error && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-background p-4 text-center text-sm text-muted-foreground">
            <p>{error}</p>
            <Button size="sm" variant="outline" onClick={() => void initCalculator()}>
              {vi.common.retry}
            </Button>
          </div>
        )}
        <div ref={containerRef} className="h-full w-full" />
      </div>
    </div>
  )
}
