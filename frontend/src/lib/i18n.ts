import { vi } from '@/locales/vi'
import type { Difficulty } from '@/services/categoryService'

export function t(path: string): string {
  const keys = path.split('.')
  let value: unknown = vi
  for (const key of keys) {
    if (value && typeof value === 'object' && key in value) {
      value = (value as Record<string, unknown>)[key]
    } else {
      return path
    }
  }
  return typeof value === 'string' ? value : path
}

export function difficultyLabel(difficulty: Difficulty): string {
  return vi.difficulty[difficulty] ?? difficulty
}
