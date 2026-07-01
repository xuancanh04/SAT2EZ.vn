import { useQuery } from '@tanstack/react-query'
import { categoryService, type Difficulty } from '@/services/categoryService'
import type { PaginationParams } from '@/types'

export function useCategories(params?: PaginationParams & { difficulty?: Difficulty }) {
  return useQuery({
    queryKey: ['categories', params],
    queryFn: () => categoryService.getAll(params),
  })
}

export function useCategory(slug: string) {
  return useQuery({
    queryKey: ['category', slug],
    queryFn: () => categoryService.getBySlug(slug),
    enabled: !!slug,
  })
}

export function useCategoryStats(id: string) {
  return useQuery({
    queryKey: ['category-stats', id],
    queryFn: () => categoryService.getStats(id),
    enabled: !!id,
  })
}
