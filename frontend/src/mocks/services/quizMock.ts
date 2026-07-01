import type { PaginationParams } from '@/types'
import type { Difficulty } from '@/services/categoryService'
import { getMockDb } from '../store'
import { delay, paginate } from '../utils'

export const mockQuizService = {
  getAll: async (
    params?: PaginationParams & {
      isMockTest?: boolean
      categoryId?: string
      difficulty?: Difficulty
    },
  ) => {
    await delay()
    const db = getMockDb()
    let items = db.quizzes.filter((q) => q.status === 'PUBLISHED')

    if (params?.isMockTest !== undefined) {
      items = items.filter((q) => q.isMockTest === params.isMockTest)
    }
    if (params?.categoryId) {
      items = items.filter((q) => q.categoryId === params.categoryId)
    }
    if (params?.difficulty) {
      items = items.filter((q) => q.difficulty === params.difficulty)
    }

    const data = items.map((q) => {
      const cat = db.categories.find((c) => c.id === q.categoryId)!
      return {
        id: q.id,
        title: q.title,
        slug: q.slug,
        description: q.description,
        difficulty: q.difficulty,
        questionCount: q.questionCount,
        estimatedTime: q.estimatedTime,
        timeLimit: q.timeLimit,
        isMockTest: q.isMockTest,
        category: { id: cat.id, name: cat.name, slug: cat.slug },
      }
    })

    return paginate(data, params)
  },

  getBySlug: async (slug: string) => {
    await delay()
    const db = getMockDb()
    const quiz = db.quizzes.find((q) => q.slug === slug && q.status === 'PUBLISHED')
    if (!quiz) throw new Error('Quiz not found')
    const cat = db.categories.find((c) => c.id === quiz.categoryId)!
    return {
      id: quiz.id,
      title: quiz.title,
      slug: quiz.slug,
      description: quiz.description,
      difficulty: quiz.difficulty,
      questionCount: quiz.questionCount,
      estimatedTime: quiz.estimatedTime,
      timeLimit: quiz.timeLimit,
      isMockTest: quiz.isMockTest,
      category: { id: cat.id, name: cat.name, slug: cat.slug },
    }
  },
}
