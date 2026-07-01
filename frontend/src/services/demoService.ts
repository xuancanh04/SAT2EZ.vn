import { apiClient } from '@/api/client'
import type { PaginatedResponse, PaginationParams } from '@/types'

export const dashboardService = {
  getStats: async () => {
    const { data } = await apiClient.get('/dashboard/stats')
    return data
  },
}

export const attemptService = {
  start: async (quizSlug: string) => {
    const { data } = await apiClient.post('/attempts/start', { quizSlug })
    return data
  },
  saveAnswer: async (attemptId: string, payload: {
    questionId: string
    answerId?: string
    isFlagged?: boolean
    currentIndex?: number
  }) => {
    const { data } = await apiClient.patch(`/attempts/${attemptId}/answer`, payload)
    return data
  },
  submit: async (attemptId: string) => {
    const { data } = await apiClient.post(`/attempts/${attemptId}/submit`)
    return data
  },
  getHistory: async (params?: PaginationParams) => {
    const { data } = await apiClient.get<PaginatedResponse<HistoryItem>>('/attempts/history', { params })
    return data
  },
  getResult: async (attemptId: string) => {
    const { data } = await apiClient.get(`/attempts/${attemptId}/result`)
    return data
  },
  getReview: async (attemptId: string) => {
    const { data } = await apiClient.get(`/attempts/${attemptId}/review`)
    return data
  },
}

export interface HistoryItem {
  id: string
  quizTitle: string
  quizSlug: string
  isMockTest: boolean
  completedAt: string
  timeSpent: number
  scaledScore: number
  accuracy: number
  correctCount: number
  totalQuestions: number
}

export const bookmarkService = {
  getAll: async () => {
    const { data } = await apiClient.get('/bookmarks')
    return data
  },
  toggle: async (questionId: string) => {
    const { data } = await apiClient.post('/bookmarks/toggle', { questionId })
    return data
  },
}

export const notificationService = {
  getAll: async () => {
    const { data } = await apiClient.get('/notifications')
    return data
  },
  markRead: async (id: string) => {
    const { data } = await apiClient.patch(`/notifications/${id}/read`)
    return data
  },
  markAllRead: async () => {
    const { data } = await apiClient.patch('/notifications/read-all')
    return data
  },
  getUnreadCount: async () => {
    const { data } = await apiClient.get<{ count: number }>('/notifications/unread-count')
    return data
  },
}

export const analyticsService = {
  getAnalytics: async () => {
    const { data } = await apiClient.get('/analytics')
    return data
  },
}

export const leaderboardService = {
  getTop: async () => {
    const { data } = await apiClient.get('/leaderboard')
    return data
  },
}
