import type { PaginatedResponse, PaginationParams } from '@/types'

export class MockApiError extends Error {
  statusCode: number

  constructor(statusCode: number, message: string) {
    super(message)
    this.statusCode = statusCode
    this.name = 'MockApiError'
  }
}

export function delay(ms = 120): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export function genId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function nowIso(): string {
  return new Date().toISOString()
}

export function paginate<T>(
  items: T[],
  params?: PaginationParams,
): PaginatedResponse<T> {
  const page = Math.max(1, params?.page ?? 1)
  const limit = Math.min(100, Math.max(1, params?.limit ?? 10))
  let filtered = [...items]

  if (params?.search) {
    const q = params.search.toLowerCase()
    filtered = filtered.filter((item) =>
      JSON.stringify(item).toLowerCase().includes(q),
    )
  }

  const sortBy = params?.sortBy
  const sortOrder = params?.sortOrder === 'asc' ? 1 : -1
  if (sortBy) {
    filtered.sort((a, b) => {
      const av = (a as Record<string, unknown>)[sortBy]
      const bv = (b as Record<string, unknown>)[sortBy]
      if (av === bv) return 0
      if (av == null) return 1
      if (bv == null) return -1
      return av < bv ? -sortOrder : sortOrder
    })
  }

  const total = filtered.length
  const start = (page - 1) * limit
  const data = filtered.slice(start, start + limit)

  return {
    data,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    },
  }
}

export function calcScaledScore(correct: number, total: number): number {
  if (total === 0) return 400
  return Math.round(400 + (correct / total) * 400)
}
