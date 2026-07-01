import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AuthAlert, authFormCardClass } from '@/components/auth/AuthFormCard'
import { authService } from '@/services/authService'
import { getApiErrorMessage } from '@/api/client'
import { vi } from '@/locales/vi'

const schema = z
  .object({
    password: z.string().min(8, vi.validation.passwordMin),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: vi.validation.passwordMismatch,
    path: ['confirmPassword'],
  })

type FormData = z.infer<typeof schema>

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token') ?? ''
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setError(null)
    try {
      await authService.resetPassword({ token, password: data.password })
      setSuccess(true)
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  if (!token) {
    return (
      <Card className={authFormCardClass()}>
        <CardHeader className="space-y-1 pb-2">
          <CardTitle className="text-2xl">{vi.auth.invalidLink}</CardTitle>
          <CardDescription>{vi.auth.invalidLinkDesc}</CardDescription>
        </CardHeader>
        <CardContent>
          <Link to="/forgot-password" className="text-primary hover:underline">
            {vi.auth.requestNewLink}
          </Link>
        </CardContent>
      </Card>
    )
  }

  if (success) {
    return (
      <Card className={authFormCardClass()}>
        <CardHeader className="space-y-1 pb-2">
          <CardTitle className="text-2xl">{vi.auth.resetTitle}</CardTitle>
          <CardDescription>{vi.auth.resetSuccess}</CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild className="w-full">
            <Link to="/?auth=login">{vi.auth.signIn}</Link>
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={authFormCardClass()}>
      <CardHeader className="space-y-1 pb-2">
        <CardTitle className="text-2xl">{vi.auth.resetTitle}</CardTitle>
        <CardDescription>{vi.auth.resetDesc}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {error && <AuthAlert>{error}</AuthAlert>}
          <div className="space-y-2">
            <Label htmlFor="password">{vi.auth.newPassword}</Label>
            <Input id="password" type="password" {...register('password')} />
            {errors.password && (
              <p className="text-sm text-destructive">{errors.password.message}</p>
            )}
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">{vi.auth.confirmPassword}</Label>
            <Input id="confirmPassword" type="password" {...register('confirmPassword')} />
            {errors.confirmPassword && (
              <p className="text-sm text-destructive">{errors.confirmPassword.message}</p>
            )}
          </div>
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? vi.auth.resetting : vi.auth.resetTitle}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
