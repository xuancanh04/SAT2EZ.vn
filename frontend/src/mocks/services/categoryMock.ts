import type { PaginationParams } from '@/types'
import type { Difficulty } from '@/services/categoryService'
import { getMockDb } from '../store'
import { delay, paginate } from '../utils'

export const mockCategoryService = {
  getAll: async (params?: PaginationParams & { difficulty?: Difficulty }) => {
    await delay()
    const db = getMockDb()
    let items = db.categories.filter((c) => c.isActive)
    if (params?.difficulty) {
      items = items.filter((c) => c.difficulty === params.difficulty)
    }
    items.sort((a, b) => a.sortOrder - b.sortOrder)
    return paginate(
      items.map((cat) => ({
        id: cat.id,
        name: cat.name,
        slug: cat.slug,
        description: cat.description,
        icon: cat.icon,
        difficulty: cat.difficulty,
        estimatedTime: cat.estimatedTime,
        questionCount: cat.questionCount,
        quizCount: cat.quizCount,
        sortOrder: cat.sortOrder,
      })),
      params,
    )
  },

  getBySlug: async (slug: string) => {
    await delay()
    const db = getMockDb()
    const category = db.categories.find((c) => c.slug === slug && c.isActive)
    if (!category) throw new Error('Category not found')

    const quizzes = db.quizzes
      .filter((q) => q.categoryId === category.id && q.status === 'PUBLISHED')
      .map((q) => ({
        id: q.id,
        title: q.title,
        slug: q.slug,
        difficulty: q.difficulty,
        questionCount: q.questionCount,
        estimatedTime: q.estimatedTime,
        isMockTest: q.isMockTest,
      }))

    return {
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      icon: category.icon,
      difficulty: category.difficulty,
      estimatedTime: category.estimatedTime,
      questionCount: category.questionCount,
      quizCount: category.quizCount,
      sortOrder: category.sortOrder,
      quizzes,
    }
  },

  getStats: async (id: string) => {
    await delay()
    const db = getMockDb()
    const category = db.categories.find((c) => c.id === id)
    if (!category) throw new Error('Category not found')

    const categoryQuizIds = new Set(
      db.quizzes.filter((q) => q.categoryId === id).map((q) => q.id),
    )
    const attempts = db.attempts.filter(
      (a) => a.status === 'COMPLETED' && categoryQuizIds.has(a.quizId),
    )
    const totalAttempts = attempts.length
    let correct = 0
    let total = 0
    for (const a of attempts) {
      for (const ua of a.userAnswers) {
        if (db.questions.find((q) => q.id === ua.questionId)?.categoryId === id) {
          total++
          if (ua.isCorrect) correct++
        }
      }
    }
    const accuracy = total > 0 ? Math.round((correct / total) * 1000) / 10 : 0

    return {
      categoryId: id,
      progress: Math.min(100, totalAttempts * 15),
      accuracy,
      avgQuizAccuracy: accuracy,
      totalAttempts,
      questionsAnswered: total,
    }
  },
}
