import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  adminService,
  type AdminQuiz,
  type AnswerInput,
} from '@/services/adminService'
import type { PaginationParams } from '@/types'

export function useAdminStats() {
  return useQuery({ queryKey: ['admin-stats'], queryFn: adminService.getStats })
}

export function useAdminUsers(params?: PaginationParams) {
  return useQuery({
    queryKey: ['admin-users', params],
    queryFn: () => adminService.listUsers(params),
  })
}

export function useUpdateAdminUser() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({
      id,
      ...payload
    }: {
      id: string
      isActive?: boolean
      role?: 'STUDENT' | 'ADMIN'
    }) => adminService.updateUser(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-users'] })
      qc.invalidateQueries({ queryKey: ['admin-stats'] })
    },
  })
}

export function useAdminCategories(params?: PaginationParams & { isActive?: string }) {
  return useQuery({
    queryKey: ['admin-categories', params],
    queryFn: () => adminService.listCategories(params),
  })
}

export function useAdminCategoryOptions() {
  return useQuery({
    queryKey: ['admin-categories-all'],
    queryFn: adminService.listAllCategories,
  })
}

export function useCreateCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: adminService.createCategory,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-categories'] })
      qc.invalidateQueries({ queryKey: ['admin-categories-all'] })
      qc.invalidateQueries({ queryKey: ['admin-stats'] })
    },
  })
}

export function useUpdateCategory() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...payload }: { id: string } & Parameters<typeof adminService.updateCategory>[1]) =>
      adminService.updateCategory(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-categories'] })
      qc.invalidateQueries({ queryKey: ['admin-categories-all'] })
      qc.invalidateQueries({ queryKey: ['admin-stats'] })
    },
  })
}

export function useAdminQuestions(
  params?: PaginationParams & { categoryId?: string; status?: string; difficulty?: string },
) {
  return useQuery({
    queryKey: ['admin-questions', params],
    queryFn: () => adminService.listQuestions(params),
  })
}

export function useAdminQuestion(id: string | undefined) {
  return useQuery({
    queryKey: ['admin-question', id],
    queryFn: () => adminService.getQuestion(id!),
    enabled: !!id,
  })
}

export function useCreateQuestion() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: adminService.createQuestion,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-questions'] })
      qc.invalidateQueries({ queryKey: ['admin-stats'] })
    },
  })
}

export function useUpdateQuestion() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...payload }: { id: string } & Parameters<typeof adminService.updateQuestion>[1]) =>
      adminService.updateQuestion(id, payload),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['admin-questions'] })
      qc.invalidateQueries({ queryKey: ['admin-question', vars.id] })
      qc.invalidateQueries({ queryKey: ['admin-stats'] })
    },
  })
}

export function useDeleteQuestion() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: adminService.deleteQuestion,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-questions'] })
      qc.invalidateQueries({ queryKey: ['admin-stats'] })
    },
  })
}

export function useAdminQuizzes(
  params?: PaginationParams & { status?: string; isMockTest?: string },
) {
  return useQuery({
    queryKey: ['admin-quizzes', params],
    queryFn: () => adminService.listQuizzes(params),
  })
}

export function useAdminQuiz(id: string | undefined) {
  return useQuery({
    queryKey: ['admin-quiz', id],
    queryFn: () => adminService.getQuiz(id!),
    enabled: !!id,
  })
}

export function useCreateQuiz() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: adminService.createQuiz,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-quizzes'] })
      qc.invalidateQueries({ queryKey: ['admin-stats'] })
    },
  })
}

export function useUpdateQuiz() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, ...payload }: { id: string } & Parameters<typeof adminService.updateQuiz>[1]) =>
      adminService.updateQuiz(id, payload),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['admin-quizzes'] })
      qc.invalidateQueries({ queryKey: ['admin-quiz', vars.id] })
      qc.invalidateQueries({ queryKey: ['admin-stats'] })
    },
  })
}

export function useUpdateQuizStatus() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: AdminQuiz['status'] }) =>
      adminService.updateQuizStatus(id, status),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-quizzes'] })
      qc.invalidateQueries({ queryKey: ['admin-stats'] })
    },
  })
}

export function useSetQuizQuestions() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ id, questionIds }: { id: string; questionIds: string[] }) =>
      adminService.setQuizQuestions(id, questionIds),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['admin-quiz', vars.id] })
      qc.invalidateQueries({ queryKey: ['admin-quizzes'] })
    },
  })
}

export function useAdminAttempts(params?: PaginationParams & { status?: string }) {
  return useQuery({
    queryKey: ['admin-attempts', params],
    queryFn: () => adminService.listAttempts(params),
  })
}

export function useAdminSettings() {
  return useQuery({
    queryKey: ['admin-settings'],
    queryFn: adminService.listSettings,
  })
}

export function useUpdateSetting() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: ({ key, value }: { key: string; value: string }) =>
      adminService.updateSetting(key, value),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-settings'] }),
  })
}

export type { AnswerInput }
