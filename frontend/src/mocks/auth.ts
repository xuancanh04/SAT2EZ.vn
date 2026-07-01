import { useAuthStore } from '@/store/authStore'
import { MockApiError } from './utils'

export function getCurrentUserId(): string {
  const user = useAuthStore.getState().user
  if (!user?.id) {
    throw new MockApiError(401, 'Chưa đăng nhập')
  }
  return user.id
}

export function requireUserId(): string {
  return getCurrentUserId()
}
