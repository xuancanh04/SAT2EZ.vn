import { useState } from 'react'
import { Link } from 'react-router-dom'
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

const schema = z.object({
  email: z.string().email(vi.validation.emailInvalid),
})

type FormData = z.infer<typeof schema>

export default function ForgotPasswordPage() {
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  const onSubmit = async (data: FormData) => {
    setError(null)
    setSuccess(null)
    try {
      const response = await authService.forgotPassword(data)
      setSuccess(response.message)
    } catch (err) {
      setError(getApiErrorMessage(err))
    }
  }

  return (
    <Card className={authFormCardClass()}>
      <CardHeader className="space-y-1 pb-2">
        <CardTitle className="text-2xl">{vi.auth.forgotTitle}</CardTitle>
        <CardDescription>{vi.auth.forgotDesc}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {error && <AuthAlert>{error}</AuthAlert>}
          {success && <AuthAlert variant="success">{success}</AuthAlert>}
          <div className="space-y-2">
            <Label htmlFor="email">{vi.auth.email}</Label>
            <Input id="email" type="email" placeholder={vi.auth.emailPlaceholder} {...register('email')} />
            {errors.email && (
              <p className="text-sm text-destructive">{errors.email.message}</p>
            )}
          </div>
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? vi.auth.sending : vi.auth.sendResetLink}
          </Button>
          <p className="text-center text-sm text-muted-foreground">
            <Link to="/?auth=login" className="text-primary hover:underline">
              {vi.auth.backToSignIn}
            </Link>
          </p>
        </form>
      </CardContent>
    </Card>
  )
}
