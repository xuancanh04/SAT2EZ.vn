import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import type { ApiError } from '@/types'
import { useAuthStore } from '@/store/authStore'
import { isDemoMode } from '@/lib/demoMode'
import { MockApiError } from '@/mocks/utils'

const API_URL = import.meta.env.VITE_API_URL ?? '/api'
const demoMode = isDemoMode()

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
})

let refreshPromise: Promise<string> | null = null
let isRedirectingToLogin = false

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = localStorage.getItem('accessToken')
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError<ApiError>) => {
    if (demoMode) return Promise.reject(error)

    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean }
    const isAuthRoute = originalRequest?.url?.includes('/auth/')

    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      !isAuthRoute
    ) {
      originalRequest._retry = true

      try {
        if (!refreshPromise) {
          refreshPromise = refreshAccessToken()
        }
        const newToken = await refreshPromise
        refreshPromise = null

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`
        }
        return apiClient(originalRequest)
      } catch {
        refreshPromise = null
        handleAuthFailure()
      }
    }

    return Promise.reject(error)
  },
)

function handleAuthFailure() {
  if (isRedirectingToLogin) return
  isRedirectingToLogin = true

  useAuthStore.getState().logout()

  if (window.location.pathname !== '/') {
    window.location.href = '/'
  } else {
    isRedirectingToLogin = false
  }
}

async function refreshAccessToken(): Promise<string> {
  const refreshToken = localStorage.getItem('refreshToken')
  if (!refreshToken) {
    throw new Error('No refresh token')
  }

  const { data } = await axios.post<{ accessToken: string }>(
    `${API_URL}/auth/refresh`,
    { refreshToken },
  )

  localStorage.setItem('accessToken', data.accessToken)
  useAuthStore.setState({ accessToken: data.accessToken })
  return data.accessToken
}

export function getApiErrorMessage(error: unknown): string {
  if (error instanceof MockApiError) {
    return error.message
  }
  if (axios.isAxiosError<ApiError>(error)) {
    return error.response?.data?.message ?? error.message
  }
  if (error instanceof Error) {
    return error.message
  }
  return 'Đã xảy ra lỗi không mong muốn'
}
