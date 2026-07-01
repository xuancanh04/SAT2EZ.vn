import { isDemoMode } from '@/lib/demoMode'
import { apiClient } from '@/api/client'
import type { PaginatedResponse, PaginationParams } from '@/types'
import { mockCategoryService } from '@/mocks/services/categoryMock'

export type Difficulty = 'EASY' | 'MEDIUM' | 'HARD' | 'EXPERT'

export interface Category {
  id: string
  name: string
  slug: string
  description: string | null
  icon: string | null
  difficulty: Difficulty
  estimatedTime: number
  questionCount: number
  quizCount: number
  sortOrder: number
}

export interface CategoryStats {
  categoryId: string
  progress: number
  accuracy: number
  avgQuizAccuracy: number
  totalAttempts: number
  questionsAnswered: number
}

export interface CategoryQuiz {
  id: string
  title: string
  slug: string
  difficulty: Difficulty
  questionCount: number
  estimatedTime: number
  isMockTest: boolean
}

const realCategoryService = {
  getAll: async (params?: PaginationParams & { difficulty?: Difficulty }) => {
    const { data } = await apiClient.get<PaginatedResponse<Category>>('/categories', { params })
    return data
  },

  getBySlug: async (slug: string) => {
    const { data } = await apiClient.get<Category & { quizzes: CategoryQuiz[] }>(`/categories/${slug}`)
    return data
  },

  getStats: async (id: string) => {
    const { data } = await apiClient.get<CategoryStats>(`/categories/stats/${id}`)
    return data
  },
}

export const categoryService = isDemoMode() ? mockCategoryService : realCategoryService
