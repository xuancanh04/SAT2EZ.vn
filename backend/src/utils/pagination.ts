export interface PaginationQuery {
  page?: number
  limit?: number
  search?: string
  sortBy?: string
  sortOrder?: 'asc' | 'desc'
}

export function parsePagination(query: Record<string, unknown>) {
  const page = Math.max(1, Number(query.page) || 1)
  const limit = Math.min(100, Math.max(1, Number(query.limit) || 10))
  const skip = (page - 1) * limit
  const search = typeof query.search === 'string' ? query.search : undefined
  const sortBy = typeof query.sortBy === 'string' ? query.sortBy : 'createdAt'
  const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc'

  return { page, limit, skip, search, sortBy, sortOrder }
}

export function paginatedResponse<T>(
  data: T[],
  total: number,
  page: number,
  limit: number,
) {
  return {
    data,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    },
  }
}
