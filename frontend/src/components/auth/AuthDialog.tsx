import { useEffect, useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { LoginForm } from '@/components/auth/LoginForm'
import { RegisterForm } from '@/components/auth/RegisterForm'
import { BRAND_LOGO_ALT, BRAND_LOGO_SRC } from '@/lib/brand'
import { vi } from '@/locales/vi'

export type AuthView = 'login' | 'register'

interface AuthDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  defaultView?: AuthView
}

export function AuthDialog({ open, onOpenChange, defaultView = 'login' }: AuthDialogProps) {
  const [view, setView] = useState<AuthView>(defaultView)

  useEffect(() => {
    if (open) setView(defaultView)
  }, [open, defaultView])

  const isLogin = view === 'login'

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="gap-0 overflow-hidden border-border/50 p-0 shadow-2xl sm:max-w-[420px]">
        <div className="h-1 bg-gradient-to-r from-primary via-primary/70 to-sky-400/80" />

        <div className="p-6 sm:p-8">
          <DialogHeader className="space-y-3 text-center sm:text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/8 ring-1 ring-primary/15">
              <img src={BRAND_LOGO_SRC} alt={BRAND_LOGO_ALT} className="h-9 w-auto object-contain" />
            </div>
            <DialogTitle className="text-2xl font-bold tracking-tight text-foreground">
              {isLogin ? vi.auth.welcomeBack : vi.auth.createAccount}
            </DialogTitle>
            <DialogDescription className="text-base leading-relaxed text-muted-foreground">
              {isLogin ? vi.auth.signInDesc : vi.auth.createAccountDesc}
            </DialogDescription>
          </DialogHeader>

          <div className="mt-7">
            {isLogin ? (
              <LoginForm
                onSuccess={() => onOpenChange(false)}
                onSwitchToRegister={() => setView('register')}
              />
            ) : (
              <RegisterForm
                onSuccess={() => onOpenChange(false)}
                onSwitchToLogin={() => setView('login')}
              />
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
