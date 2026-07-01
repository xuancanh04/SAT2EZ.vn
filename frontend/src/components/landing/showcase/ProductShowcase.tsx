import type { ReactNode } from 'react'
import { BRAND_LOGO_SRC } from '@/lib/brand'
import { cn } from '@/lib/utils'

function BrowserFrame({
  url,
  children,
  className,
}: {
  url: string
  children: ReactNode
  className?: string
}) {
  return (
    <div
      className={cn(
        'overflow-hidden rounded-xl border border-border/70 bg-card shadow-[0_20px_50px_-12px_rgba(30,41,59,0.18)]',
        className,
      )}
    >
      <div className="flex items-center gap-3 border-b border-border/60 bg-muted/40 px-4 py-2.5">
        <div className="flex gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
        </div>
        <div className="mx-auto flex h-7 min-w-0 flex-1 max-w-[220px] items-center justify-center rounded-md bg-background px-3 text-[11px] text-muted-foreground sm:max-w-xs">
          <span className="truncate">{url}</span>
        </div>
      </div>
      <div className="bg-background">{children}</div>
    </div>
  )
}

export function DashboardPreview({ className }: { className?: string }) {
  return (
    <BrowserFrame url="sat2ez.com/dashboard" className={className}>
      <div className="flex min-h-[280px] sm:min-h-[320px]">
        <aside className="hidden w-14 shrink-0 border-r border-border/60 bg-sidebar p-2 sm:block">
          <img src={BRAND_LOGO_SRC} alt="" className="mx-auto mb-4 h-8 w-8 rounded-md object-cover object-top" />
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="mb-2 h-7 rounded-md bg-muted" />
          ))}
        </aside>
        <div className="flex-1 p-4 sm:p-5">
          <div className="mb-4 h-5 w-40 rounded bg-foreground/10" />
          <div className="mb-2 h-3 w-56 max-w-full rounded bg-muted" />
          <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
            {[
              { label: 'Câu đã luyện', value: '248', valueClass: 'text-primary' },
              { label: 'Độ chính xác', value: '87%', valueClass: 'text-emerald-700' },
              { label: 'Chuỗi ngày', value: '12', valueClass: 'text-amber-700' },
              { label: 'Điểm dự đoán', value: '720', valueClass: 'text-sky-700' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-lg border border-border/60 p-3">
                <p className="text-[10px] text-muted-foreground">{stat.label}</p>
                <p className={cn('mt-1 text-lg font-bold', stat.valueClass)}>{stat.value}</p>
              </div>
            ))}
          </div>
          <div className="mt-4 rounded-lg border border-border/60 p-3">
            <div className="mb-3 flex items-center justify-between">
              <div className="h-3 w-28 rounded bg-foreground/10" />
              <div className="h-6 w-20 rounded-md bg-primary/15" />
            </div>
            <div className="space-y-2">
              <div className="h-2 w-full rounded-full bg-muted">
                <div className="h-2 w-[72%] rounded-full bg-primary" />
              </div>
              <div className="flex justify-between text-[10px] text-muted-foreground">
                <span>Đại số</span>
                <span>72%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </BrowserFrame>
  )
}

export function PracticePreview({ className }: { className?: string }) {
  return (
    <BrowserFrame url="sat2ez.com/quiz/algebra-basics" className={className}>
      <div className="p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between">
          <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[11px] font-medium text-primary">
            Đại số · Câu 4/10
          </span>
          <span className="text-[11px] text-muted-foreground">12:45</span>
        </div>
        <p className="text-sm font-medium leading-relaxed">
          If 3x + 7 = 22, what is the value of x?
        </p>
        <div className="mt-4 space-y-2">
          {['A. 3', 'B. 5', 'C. 7', 'D. 15'].map((opt, i) => (
            <div
              key={opt}
              className={cn(
                'rounded-lg border px-3 py-2.5 text-sm',
                i === 1 ? 'border-primary bg-primary/5 font-medium text-primary' : 'border-border/60',
              )}
            >
              {opt}
            </div>
          ))}
        </div>
      </div>
    </BrowserFrame>
  )
}

export function MockTestPreview({ className }: { className?: string }) {
  return (
    <BrowserFrame url="sat2ez.com/mock-tests" className={className}>
      <div className="p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold">SAT Math Mock #3</p>
            <p className="text-[11px] text-muted-foreground">Module 1 · 22 câu</p>
          </div>
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-center dark:border-amber-900/40 dark:bg-amber-950/30">
            <p className="text-[10px] uppercase tracking-wide text-amber-700 dark:text-amber-400">Còn lại</p>
            <p className="text-lg font-bold tabular-nums text-amber-800 dark:text-amber-300">32:15</p>
          </div>
        </div>
        <div className="mb-4 h-1.5 w-full overflow-hidden rounded-full bg-muted">
          <div className="h-full w-[58%] rounded-full bg-amber-500" />
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          A circle has radius 6. What is the area of the circle?
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {['12π', '36π', '6π', '18π'].map((v) => (
            <div key={v} className="rounded-lg border border-border/60 px-3 py-2 text-center text-sm">
              {v}
            </div>
          ))}
        </div>
      </div>
    </BrowserFrame>
  )
}

export function AnalyticsPreview({ className }: { className?: string }) {
  const bars = [42, 68, 55, 78, 64, 85, 72]
  return (
    <BrowserFrame url="sat2ez.com/analytics" className={className}>
      <div className="p-4 sm:p-5">
        <div className="mb-4 grid grid-cols-3 gap-2">
          {[
            { l: 'Điểm TB', v: '720' },
            { l: 'Chính xác', v: '87%' },
            { l: 'Tuần này', v: '+24' },
          ].map((s) => (
            <div key={s.l} className="rounded-lg border border-border/60 p-2 text-center">
              <p className="text-[10px] text-muted-foreground">{s.l}</p>
              <p className="text-base font-bold text-primary">{s.v}</p>
            </div>
          ))}
        </div>
        <div className="rounded-lg border border-border/60 p-3">
          <p className="mb-3 text-xs font-medium text-muted-foreground">Tiến độ 7 ngày qua</p>
          <div className="flex h-24 items-end justify-between gap-1.5">
            {bars.map((h, i) => (
              <div
                key={i}
                className="flex-1 rounded-t bg-primary/80"
                style={{ height: `${h}%` }}
              />
            ))}
          </div>
        </div>
      </div>
    </BrowserFrame>
  )
}
