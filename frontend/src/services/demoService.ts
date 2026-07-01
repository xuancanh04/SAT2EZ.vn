import { isDemoMode } from '@/lib/demoMode'
import { apiClient } from '@/api/client'
import type { PaginatedResponse, PaginationParams } from '@/types'
import {
  mockAnalyticsService,
  mockAttemptService,
  mockBookmarkService,
  mockDashboardService,
  mockLeaderboardService,
  mockNotificationService,
} from '@/mocks/services/studentMock'

const realDashboardService = {
  getStats: async () => {
    const { data } = await apiClient.get('/dashboard/stats')
    return data
  },
}

const realAttemptService = {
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

const realBookmarkService = {
  getAll: async () => {
    const { data } = await apiClient.get('/bookmarks')
    return data
  },
  toggle: async (questionId: string) => {
    const { data } = await apiClient.post('/bookmarks/toggle', { questionId })
    return data
  },
}

const realNotificationService = {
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

const realAnalyticsService = {
  getAnalytics: async () => {
    const { data } = await apiClient.get('/analytics')
    return data
  },
}

const realLeaderboardService = {
  getTop: async () => {
    const { data } = await apiClient.get('/leaderboard')
    return data
  },
}

const demo = isDemoMode()

export const dashboardService = demo ? mockDashboardService : realDashboardService
export const attemptService = demo ? mockAttemptService : realAttemptService
export const bookmarkService = demo ? mockBookmarkService : realBookmarkService
export const notificationService = demo ? mockNotificationService : realNotificationService
export const analyticsService = demo ? mockAnalyticsService : realAnalyticsService
export const leaderboardService = demo ? mockLeaderboardService : realLeaderboardService
