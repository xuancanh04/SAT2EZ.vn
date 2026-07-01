import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { AuthAlert } from '@/components/auth/AuthFormCard'
import { authService } from '@/services/authService'
import { useAuthStore } from '@/store/authStore'
import { getApiErrorMessage } from '@/api/client'
import { getRoleHomePath } from '@/lib/auth'
import { cn } from '@/lib/utils'
import { vi } from '@/locales/vi'

const loginSchema = z.object({
  email: z.string().email(vi.validation.emailInvalid),
  password: z.string().min(1, vi.validation.passwordRequired),
})

type LoginFormData = z.infer<typeof loginSchema>

interface LoginFormProps {
  onSuccess?: () => void
  onSwitchToRegister?: () => void
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  )
}

const fieldClassName =
  'h-11 border-border/70 bg-muted/35 shadow-none transition-colors focus-visible:bg-background'

export function LoginForm({ onSuccess, onSwitchToRegister }: LoginFormProps) {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)
  const [error, setError] = useState<string | null>(null)
  const [googleNotice, setGoogleNotice] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: LoginFormData) => {
    setError(null)
    setGoogleNotice(null)
    try {
      const response = await authService.login(data)
      setAuth(response.user, response.tokens.accessToken, response.tokens.refreshToken)
      onSuccess?.()
      navigate(getRoleHomePath(response.user.role))
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  const handleGoogleSignIn = () => {
    setError(null)
    setGoogleNotice(vi.auth.googleComingSoon)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {error && <AuthAlert>{error}</AuthAlert>}

      <div className="space-y-2">
        <Label htmlFor="login-email" className="text-sm font-medium text-foreground/90">
          {vi.auth.email}
        </Label>
        <Input
          id="login-email"
          type="email"
          autoComplete="email"
          placeholder={vi.auth.emailPlaceholder}
          className={fieldClassName}
          {...register('email')}
        />
        {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <Label htmlFor="login-password" className="text-sm font-medium text-foreground/90">
            {vi.auth.password}
          </Label>
          <Link
            to="/forgot-password"
            className="text-sm font-medium text-primary transition-colors hover:text-primary/80 hover:underline"
          >
            {vi.auth.forgotPassword}
          </Link>
        </div>
        <Input
          id="login-password"
          type="password"
          autoComplete="current-password"
          className={fieldClassName}
          {...register('password')}
        />
        {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
      </div>

      <Button
        type="submit"
        className="h-11 w-full rounded-lg text-base font-semibold shadow-sm"
        disabled={isSubmitting}
      >
        {isSubmitting ? vi.auth.signingIn : vi.auth.signIn}
      </Button>

      <div className="relative py-1">
        <div className="absolute inset-0 flex items-center" aria-hidden="true">
          <span className="w-full border-t border-border/70" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-background px-3 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {vi.auth.orContinueWith}
          </span>
        </div>
      </div>

      <Button
        type="button"
        variant="outline"
        className={cn(
          'h-11 w-full gap-2.5 rounded-lg border-border/80 bg-background text-base font-medium',
          'shadow-sm transition-colors hover:bg-muted/40',
        )}
        onClick={handleGoogleSignIn}
      >
        <GoogleIcon className="h-5 w-5 shrink-0" />
        {vi.auth.signInWithGoogle}
      </Button>

      {googleNotice && <AuthAlert variant="info">{googleNotice}</AuthAlert>}

      {onSwitchToRegister && (
        <p className="pt-1 text-center text-sm text-muted-foreground">
          {vi.auth.noAccount}{' '}
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="font-medium text-primary transition-colors hover:text-primary/80 hover:underline"
          >
            {vi.auth.signUp}
          </button>
        </p>
      )}
    </form>
  )
}
