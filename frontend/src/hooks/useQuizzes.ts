import { useQuery } from '@tanstack/react-query'
import { quizService } from '@/services/quizService'
import type { PaginationParams } from '@/types'
import type { Difficulty } from '@/services/categoryService'

export function useQuizzes(params?: PaginationParams & { isMockTest?: boolean; categoryId?: string; difficulty?: Difficulty }) {
  return useQuery({
    queryKey: ['quizzes', params],
    queryFn: () => quizService.getAll(params),
  })
}

export function useQuiz(slug: string) {
  return useQuery({
    queryKey: ['quiz', slug],
    queryFn: () => quizService.getBySlug(slug),
    enabled: !!slug,
  })
}
