import { isDemoMode } from '@/lib/demoMode'
import { apiClient } from '@/api/client'
import type { PaginatedResponse, PaginationParams } from '@/types'
import { mockQuizService } from '@/mocks/services/quizMock'
import type { Difficulty } from '@/services/categoryService'

export interface Quiz {
  id: string
  title: string
  slug: string
  description: string | null
  difficulty: Difficulty
  questionCount: number
  estimatedTime: number
  timeLimit: number | null
  isMockTest: boolean
  category: { id: string; name: string; slug: string }
}

const realQuizService = {
  getAll: async (params?: PaginationParams & { isMockTest?: boolean; categoryId?: string; difficulty?: Difficulty }) => {
    const { data } = await apiClient.get<PaginatedResponse<Quiz>>('/quizzes', { params })
    return data
  },

  getBySlug: async (slug: string) => {
    const { data } = await apiClient.get(`/quizzes/${slug}`)
    return data
  },
}

export const quizService = isDemoMode() ? mockQuizService : realQuizService
