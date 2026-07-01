import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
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
import { vi } from '@/locales/vi'

const registerSchema = z
  .object({
    firstName: z.string().min(1, vi.validation.firstNameRequired),
    lastName: z.string().min(1, vi.validation.lastNameRequired),
    email: z.string().email(vi.validation.emailInvalid),
    password: z.string().min(8, vi.validation.passwordMin),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: vi.validation.passwordMismatch,
    path: ['confirmPassword'],
  })

type RegisterFormData = z.infer<typeof registerSchema>

interface RegisterFormProps {
  onSwitchToLogin?: () => void
  onSuccess?: () => void
}

export function RegisterForm({ onSwitchToLogin, onSuccess }: RegisterFormProps) {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (data: RegisterFormData) => {
    setError(null)
    try {
      const response = await authService.register({
        email: data.email,
        password: data.password,
        firstName: data.firstName,
        lastName: data.lastName,
      })
      setAuth(response.user, response.tokens.accessToken, response.tokens.refreshToken)
      onSuccess?.()
      navigate(getRoleHomePath(response.user.role))
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {error && <AuthAlert>{error}</AuthAlert>}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="register-firstName">{vi.auth.firstName}</Label>
          <Input id="register-firstName" {...register('firstName')} />
          {errors.firstName && <p className="text-sm text-destructive">{errors.firstName.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="register-lastName">{vi.auth.lastName}</Label>
          <Input id="register-lastName" {...register('lastName')} />
          {errors.lastName && <p className="text-sm text-destructive">{errors.lastName.message}</p>}
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="register-email">{vi.auth.email}</Label>
        <Input id="register-email" type="email" placeholder={vi.auth.emailPlaceholder} {...register('email')} />
        {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="register-password">{vi.auth.password}</Label>
        <Input id="register-password" type="password" {...register('password')} />
        {errors.password && <p className="text-sm text-destructive">{errors.password.message}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="register-confirmPassword">{vi.auth.confirmPassword}</Label>
        <Input id="register-confirmPassword" type="password" {...register('confirmPassword')} />
        {errors.confirmPassword && (
          <p className="text-sm text-destructive">{errors.confirmPassword.message}</p>
        )}
      </div>
      <Button type="submit" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? vi.auth.signingUp : vi.auth.createAccount}
      </Button>
      {onSwitchToLogin && (
        <p className="text-center text-sm text-muted-foreground">
          {vi.auth.hasAccount}{' '}
          <button type="button" onClick={onSwitchToLogin} className="text-primary hover:underline">
            {vi.auth.signIn}
          </button>
        </p>
      )}
    </form>
  )
}
