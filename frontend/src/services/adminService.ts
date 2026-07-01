import { isDemoMode } from '@/lib/demoMode'
import { apiClient } from '@/api/client'
import type { PaginatedResponse, PaginationParams } from '@/types'
import { mockAdminService } from '@/mocks/services/adminMock'

export interface AdminStats {
  totalUsers: number
  activeUsers: number
  students: number
  admins: number
  totalCategories: number
  activeCategories: number
  totalQuestions: number
  publishedQuestions: number
  totalQuizzes: number
  quizzesByStatus: {
    draft: number
    published: number
    archived: number
  }
  totalAttempts: number
  attemptsToday: number
  completedAttempts: number
}

export interface AdminUser {
  id: string
  email: string
  firstName: string
  lastName: string
  role: string
  isActive: boolean
  createdAt: string
}

export interface AdminCategory {
  id: string
  name: string
  slug: string
  description: string | null
  difficulty: string
  estimatedTime: number
  questionCount: number
  quizCount: number
  sortOrder: number
  isActive: boolean
  updatedAt: string
}

export interface AdminCategoryOption {
  id: string
  name: string
  slug: string
  isActive: boolean
}

export interface AdminQuestion {
  id: string
  content: string
  difficulty: string
  status: 'DRAFT' | 'PUBLISHED'
  knowledgeArea: string | null
  categoryName: string
  categorySlug: string
  answerCount: number
  quizCount: number
  createdAt: string
  updatedAt: string
}

export interface AdminQuestionDetail {
  id: string
  content: string
  categoryId: string
  categoryName: string
  knowledgeArea: string | null
  difficulty: string
  status: 'DRAFT' | 'PUBLISHED'
  explanation: string | null
  stepByStep: string | null
  hint: string | null
  answers: { id: string; content: string; isCorrect: boolean; sortOrder: number }[]
  createdAt: string
  updatedAt: string
}

export interface AdminQuiz {
  id: string
  title: string
  slug: string
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  isMockTest: boolean
  difficulty: string
  questionCount: number
  attemptCount: number
  categoryName: string
  categorySlug: string
  updatedAt: string
}

export interface AdminQuizDetail {
  id: string
  title: string
  slug: string
  description: string | null
  categoryId: string
  categoryName: string
  difficulty: string
  estimatedTime: number
  timeLimit: number | null
  isMockTest: boolean
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
  passingScore: number | null
  attemptCount: number
  questions: {
    id: string
    sortOrder: number
    content: string
    difficulty: string
    status: string
    knowledgeArea: string | null
  }[]
  updatedAt: string
}

export interface AdminAttempt {
  id: string
  status: string
  startedAt: string
  completedAt: string | null
  timeSpent: number | null
  user: { id: string; email: string; name: string }
  quiz: { id: string; title: string; slug: string; isMockTest: boolean }
  result: { rawScore: number; accuracy: number; scaledScore: number | null } | null
}

export interface AdminSetting {
  id: string
  key: string
  value: string
  type: string
  group: string
  updatedAt: string
}

export type AnswerInput = { content: string; isCorrect: boolean }

const realAdminService = {
  getStats: async (): Promise<AdminStats> => {
    const { data } = await apiClient.get<AdminStats>('/admin/stats')
    return data
  },

  listUsers: async (params?: PaginationParams): Promise<PaginatedResponse<AdminUser>> => {
    const { data } = await apiClient.get<PaginatedResponse<AdminUser>>('/admin/users', { params })
    return data
  },

  updateUser: async (
    id: string,
    payload: { isActive?: boolean; role?: 'STUDENT' | 'ADMIN' },
  ): Promise<AdminUser> => {
    const { data } = await apiClient.patch<AdminUser>(`/admin/users/${id}`, payload)
    return data
  },

  listCategories: async (
    params?: PaginationParams & { isActive?: string },
  ): Promise<PaginatedResponse<AdminCategory>> => {
    const { data } = await apiClient.get<PaginatedResponse<AdminCategory>>('/admin/categories', {
      params,
    })
    return data
  },

  listAllCategories: async (): Promise<AdminCategoryOption[]> => {
    const { data } = await apiClient.get<AdminCategoryOption[]>('/admin/categories/all')
    return data
  },

  createCategory: async (payload: {
    name: string
    slug?: string
    description?: string
    difficulty?: string
    estimatedTime?: number
    sortOrder?: number
  }): Promise<AdminCategory> => {
    const { data } = await apiClient.post<AdminCategory>('/admin/categories', payload)
    return data
  },

  updateCategory: async (
    id: string,
    payload: Partial<{
      name: string
      slug: string
      description: string
      difficulty: string
      estimatedTime: number
      sortOrder: number
      isActive: boolean
    }>,
  ): Promise<AdminCategory> => {
    const { data } = await apiClient.patch<AdminCategory>(`/admin/categories/${id}`, payload)
    return data
  },

  listQuestions: async (
    params?: PaginationParams & { categoryId?: string; status?: string; difficulty?: string },
  ): Promise<PaginatedResponse<AdminQuestion>> => {
    const { data } = await apiClient.get<PaginatedResponse<AdminQuestion>>('/admin/questions', {
      params,
    })
    return data
  },

  getQuestion: async (id: string): Promise<AdminQuestionDetail> => {
    const { data } = await apiClient.get<AdminQuestionDetail>(`/admin/questions/${id}`)
    return data
  },

  createQuestion: async (payload: {
    content: string
    categoryId: string
    knowledgeArea?: string
    difficulty?: string
    explanation?: string
    stepByStep?: string
    hint?: string
    status?: 'DRAFT' | 'PUBLISHED'
    answers: AnswerInput[]
  }): Promise<AdminQuestion> => {
    const { data } = await apiClient.post<AdminQuestion>('/admin/questions', payload)
    return data
  },

  updateQuestion: async (
    id: string,
    payload: Partial<{
      content: string
      categoryId: string
      knowledgeArea: string
      difficulty: string
      explanation: string
      stepByStep: string
      hint: string
      status: 'DRAFT' | 'PUBLISHED'
      answers: AnswerInput[]
    }>,
  ): Promise<AdminQuestion> => {
    const { data } = await apiClient.patch<AdminQuestion>(`/admin/questions/${id}`, payload)
    return data
  },

  deleteQuestion: async (id: string): Promise<{ success: boolean }> => {
    const { data } = await apiClient.delete<{ success: boolean }>(`/admin/questions/${id}`)
    return data
  },

  listQuizzes: async (
    params?: PaginationParams & { status?: string; isMockTest?: string },
  ): Promise<PaginatedResponse<AdminQuiz>> => {
    const { data } = await apiClient.get<PaginatedResponse<AdminQuiz>>('/admin/quizzes', { params })
    return data
  },

  getQuiz: async (id: string): Promise<AdminQuizDetail> => {
    const { data } = await apiClient.get<AdminQuizDetail>(`/admin/quizzes/${id}`)
    return data
  },

  createQuiz: async (payload: {
    title: string
    slug?: string
    description?: string
    categoryId: string
    difficulty?: string
    estimatedTime?: number
    timeLimit?: number | null
    isMockTest?: boolean
    status?: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
    passingScore?: number | null
    questionIds?: string[]
  }): Promise<AdminQuizDetail> => {
    const { data } = await apiClient.post<AdminQuizDetail>('/admin/quizzes', payload)
    return data
  },

  updateQuiz: async (
    id: string,
    payload: Partial<{
      title: string
      slug: string
      description: string
      categoryId: string
      difficulty: string
      estimatedTime: number
      timeLimit: number | null
      isMockTest: boolean
      status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
      passingScore: number | null
    }>,
  ): Promise<AdminQuizDetail> => {
    const { data } = await apiClient.patch<AdminQuizDetail>(`/admin/quizzes/${id}`, payload)
    return data
  },

  updateQuizStatus: async (
    id: string,
    status: AdminQuiz['status'],
  ): Promise<AdminQuiz> => {
    const { data } = await apiClient.patch<AdminQuiz>(`/admin/quizzes/${id}/status`, { status })
    return data
  },

  setQuizQuestions: async (id: string, questionIds: string[]): Promise<AdminQuizDetail> => {
    const { data } = await apiClient.put<AdminQuizDetail>(`/admin/quizzes/${id}/questions`, {
      questionIds,
    })
    return data
  },

  listAttempts: async (
    params?: PaginationParams & { status?: string },
  ): Promise<PaginatedResponse<AdminAttempt>> => {
    const { data } = await apiClient.get<PaginatedResponse<AdminAttempt>>('/admin/attempts', {
      params,
    })
    return data
  },

  listSettings: async (): Promise<AdminSetting[]> => {
    const { data } = await apiClient.get<AdminSetting[]>('/admin/settings')
    return data
  },

  updateSetting: async (key: string, value: string): Promise<AdminSetting> => {
    const { data } = await apiClient.patch<AdminSetting>(`/admin/settings/${key}`, { value })
    return data
  },
}

export const adminService = isDemoMode() ? mockAdminService : realAdminService
