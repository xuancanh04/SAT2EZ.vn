import type { UserRole } from '@/types'

export function getRoleHomePath(role: UserRole): string {
  return role === 'ADMIN' ? '/admin' : '/dashboard'
}
