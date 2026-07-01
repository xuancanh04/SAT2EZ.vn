import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { dashboardService, attemptService, bookmarkService, notificationService, analyticsService, leaderboardService } from '@/services/demoService'
import { authService } from '@/services/authService'
import type { PaginationParams } from '@/types'

export function useDashboardStats() {
  return useQuery({ queryKey: ['dashboard-stats'], queryFn: dashboardService.getStats })
}

export function useAttemptHistory(params?: PaginationParams) {
  return useQuery({ queryKey: ['attempt-history', params], queryFn: () => attemptService.getHistory(params) })
}

export function useAttemptResult(attemptId: string) {
  return useQuery({
    queryKey: ['attempt-result', attemptId],
    queryFn: () => attemptService.getResult(attemptId),
    enabled: !!attemptId,
  })
}

export function useAttemptReview(attemptId: string) {
  return useQuery({
    queryKey: ['attempt-review', attemptId],
    queryFn: () => attemptService.getReview(attemptId),
    enabled: !!attemptId,
  })
}

export function useBookmarks() {
  return useQuery({ queryKey: ['bookmarks'], queryFn: bookmarkService.getAll })
}

export function useToggleBookmark() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: bookmarkService.toggle,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['bookmarks'] }),
  })
}

export function useNotifications() {
  return useQuery({ queryKey: ['notifications'], queryFn: notificationService.getAll })
}

export function useUnreadCount() {
  return useQuery({ queryKey: ['notifications-unread'], queryFn: notificationService.getUnreadCount })
}

export function useAnalytics() {
  return useQuery({ queryKey: ['analytics'], queryFn: analyticsService.getAnalytics })
}

export function useLeaderboard() {
  return useQuery({ queryKey: ['leaderboard'], queryFn: leaderboardService.getTop })
}

export function useProfile() {
  return useQuery({ queryKey: ['profile'], queryFn: authService.getMe })
}
