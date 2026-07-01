import { isDemoMode } from '@/lib/demoMode'
import { apiClient } from '@/api/client'
import type { AuthResponse } from '@/types'
import { mockAuthService } from '@/mocks/services/authMock'

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  email: string
  password: string
  firstName: string
  lastName: string
}

export interface ForgotPasswordPayload {
  email: string
}

export interface ResetPasswordPayload {
  token: string
  password: string
}

const realAuthService = {
  login: async (payload: LoginPayload): Promise<AuthResponse> => {
    const { data } = await apiClient.post<AuthResponse>('/auth/login', payload)
    return data
  },

  register: async (payload: RegisterPayload): Promise<AuthResponse> => {
    const { data } = await apiClient.post<AuthResponse>('/auth/register', payload)
    return data
  },

  logout: async (): Promise<void> => {
    await apiClient.post('/auth/logout')
  },

  forgotPassword: async (payload: ForgotPasswordPayload): Promise<{ message: string }> => {
    const { data } = await apiClient.post<{ message: string }>('/auth/forgot-password', payload)
    return data
  },

  resetPassword: async (payload: ResetPasswordPayload): Promise<{ message: string }> => {
    const { data } = await apiClient.post<{ message: string }>('/auth/reset-password', payload)
    return data
  },

  getMe: async () => {
    const { data } = await apiClient.get('/auth/me')
    return data
  },

  loginWithGoogle: (): void => {
    const apiUrl = import.meta.env.VITE_API_URL ?? '/api'
    window.location.href = `${apiUrl}/auth/google`
  },
}

export const authService = isDemoMode() ? mockAuthService : realAuthService

export { mockAuthService }
