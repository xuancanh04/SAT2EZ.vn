import type { PaginationParams } from '@/types'
import type { Difficulty } from '@/services/categoryService'
import type {
  AdminCategory,
  AdminCategoryOption,
  AdminQuestion,
  AdminQuestionDetail,
  AdminQuiz,
  AdminQuizDetail,
  AdminSetting,
  AdminStats,
  AdminUser,
  AnswerInput,
} from '@/services/adminService'
import { getCategoryById, getQuestionAnswers, recalcCategoryCounts, recalcQuizQuestionCount } from '../seedData'
import { getMockDb, mutateMockDb } from '../store'
import { delay, genId, MockApiError, nowIso, paginate, slugify } from '../utils'

function toAdminCategory(cat: ReturnType<typeof getCategoryById>): AdminCategory {
  return {
    id: cat!.id,
    name: cat!.name,
    slug: cat!.slug,
    description: cat!.description,
    difficulty: cat!.difficulty,
    estimatedTime: cat!.estimatedTime,
    questionCount: cat!.questionCount,
    quizCount: cat!.quizCount,
    sortOrder: cat!.sortOrder,
    isActive: cat!.isActive,
    updatedAt: cat!.updatedAt,
  }
}

function countQuizAttempts(db: ReturnType<typeof getMockDb>, quizId: string): number {
  return db.attempts.filter((a) => a.quizId === quizId).length
}

function toAdminQuestion(db: ReturnType<typeof getMockDb>, q: (typeof db.questions)[0]): AdminQuestion {
  const cat = getCategoryById(db, q.categoryId)!
  const answerCount = db.answers.filter((a) => a.questionId === q.id).length
  const quizCount = db.quizzes.filter((quiz) => quiz.questionIds.includes(q.id)).length
  return {
    id: q.id,
    content: q.content,
    difficulty: q.difficulty,
    status: q.status,
    knowledgeArea: q.knowledgeArea,
    categoryName: cat.name,
    categorySlug: cat.slug,
    answerCount,
    quizCount,
    createdAt: q.createdAt,
    updatedAt: q.updatedAt,
  }
}

function toAdminQuiz(db: ReturnType<typeof getMockDb>, quiz: (typeof db.quizzes)[0]): AdminQuiz {
  const cat = getCategoryById(db, quiz.categoryId)!
  return {
    id: quiz.id,
    title: quiz.title,
    slug: quiz.slug,
    status: quiz.status,
    isMockTest: quiz.isMockTest,
    difficulty: quiz.difficulty,
    questionCount: quiz.questionCount,
    attemptCount: countQuizAttempts(db, quiz.id),
    categoryName: cat.name,
    categorySlug: cat.slug,
    updatedAt: quiz.updatedAt,
  }
}

function toAdminQuizDetail(db: ReturnType<typeof getMockDb>, quiz: (typeof db.quizzes)[0]): AdminQuizDetail {
  const cat = getCategoryById(db, quiz.categoryId)!
  return {
    id: quiz.id,
    title: quiz.title,
    slug: quiz.slug,
    description: quiz.description,
    categoryId: quiz.categoryId,
    categoryName: cat.name,
    difficulty: quiz.difficulty,
    estimatedTime: quiz.estimatedTime,
    timeLimit: quiz.timeLimit,
    isMockTest: quiz.isMockTest,
    status: quiz.status,
    passingScore: quiz.passingScore,
    attemptCount: countQuizAttempts(db, quiz.id),
    questions: quiz.questionIds.map((qId, sortOrder) => {
      const q = db.questions.find((x) => x.id === qId)!
      return {
        id: q.id,
        sortOrder,
        content: q.content,
        difficulty: q.difficulty,
        status: q.status,
        knowledgeArea: q.knowledgeArea,
      }
    }),
    updatedAt: quiz.updatedAt,
  }
}

export const mockAdminService = {
  getStats: async (): Promise<AdminStats> => {
    await delay()
    const db = getMockDb()
    const students = db.users.filter((u) => u.role === 'STUDENT')
    const admins = db.users.filter((u) => u.role === 'ADMIN')
    const today = new Date().toISOString().slice(0, 10)
    return {
      totalUsers: db.users.length,
      activeUsers: db.users.filter((u) => u.isActive).length,
      students: students.length,
      admins: admins.length,
      totalCategories: db.categories.length,
      activeCategories: db.categories.filter((c) => c.isActive).length,
      totalQuestions: db.questions.length,
      publishedQuestions: db.questions.filter((q) => q.status === 'PUBLISHED').length,
      totalQuizzes: db.quizzes.length,
      quizzesByStatus: {
        draft: db.quizzes.filter((q) => q.status === 'DRAFT').length,
        published: db.quizzes.filter((q) => q.status === 'PUBLISHED').length,
        archived: db.quizzes.filter((q) => q.status === 'ARCHIVED').length,
      },
      totalAttempts: db.attempts.length,
      attemptsToday: db.attempts.filter((a) => a.startedAt.slice(0, 10) === today).length,
      completedAttempts: db.attempts.filter((a) => a.status === 'COMPLETED').length,
    }
  },

  listUsers: async (params?: PaginationParams) => {
    await delay()
    const db = getMockDb()
    const items: AdminUser[] = db.users.map((u) => ({
      id: u.id,
      email: u.email,
      firstName: u.firstName,
      lastName: u.lastName,
      role: u.role,
      isActive: u.isActive,
      createdAt: u.createdAt,
    }))
    return paginate(items, params)
  },

  updateUser: async (id: string, payload: { isActive?: boolean; role?: 'STUDENT' | 'ADMIN' }) => {
    await delay()
    let updated!: AdminUser
    mutateMockDb((d) => {
      const user = d.users.find((u) => u.id === id)
      if (!user) throw new MockApiError(404, 'Không tìm thấy người dùng')
      if (payload.isActive !== undefined) user.isActive = payload.isActive
      if (payload.role) user.role = payload.role
      user.updatedAt = nowIso()
      updated = {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        isActive: user.isActive,
        createdAt: user.createdAt,
      }
    })
    return updated!
  },

  listCategories: async (params?: PaginationParams & { isActive?: string }) => {
    await delay()
    const db = getMockDb()
    let items = db.categories
    if (params?.isActive === 'true') items = items.filter((c) => c.isActive)
    if (params?.isActive === 'false') items = items.filter((c) => !c.isActive)
    return paginate(items.map((c) => toAdminCategory(c)), params)
  },

  listAllCategories: async (): Promise<AdminCategoryOption[]> => {
    await delay()
    const db = getMockDb()
    return db.categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      isActive: c.isActive,
    }))
  },

  createCategory: async (payload: {
    name: string
    slug?: string
    description?: string
    difficulty?: string
    estimatedTime?: number
    sortOrder?: number
  }) => {
    await delay()
    const ts = nowIso()
    const id = genId('cat')
    const slug = payload.slug || slugify(payload.name)
    let created!: AdminCategory
    mutateMockDb((d) => {
      if (d.categories.some((c) => c.slug === slug)) {
        throw new MockApiError(409, 'Slug đã tồn tại')
      }
      const cat = {
        id,
        name: payload.name,
        slug,
        description: payload.description ?? null,
        icon: null,
        difficulty: (payload.difficulty ?? 'MEDIUM') as Difficulty,
        estimatedTime: payload.estimatedTime ?? 30,
        questionCount: 0,
        quizCount: 0,
        sortOrder: payload.sortOrder ?? d.categories.length + 1,
        isActive: true,
        updatedAt: ts,
      }
      d.categories.push(cat)
      created = toAdminCategory(cat)
    })
    return created!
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
  ) => {
    await delay()
    let updated!: AdminCategory
    mutateMockDb((d) => {
      const cat = d.categories.find((c) => c.id === id)
      if (!cat) throw new MockApiError(404, 'Không tìm thấy chủ đề')
      Object.assign(cat, payload, { updatedAt: nowIso() })
      updated = toAdminCategory(cat)
    })
    return updated!
  },

  listQuestions: async (
    params?: PaginationParams & { categoryId?: string; status?: string; difficulty?: string },
  ) => {
    await delay()
    const db = getMockDb()
    let items = db.questions
    if (params?.categoryId) items = items.filter((q) => q.categoryId === params.categoryId)
    if (params?.status) items = items.filter((q) => q.status === params.status)
    if (params?.difficulty) items = items.filter((q) => q.difficulty === params.difficulty)
    return paginate(items.map((q) => toAdminQuestion(db, q)), params)
  },

  getQuestion: async (id: string): Promise<AdminQuestionDetail> => {
    await delay()
    const db = getMockDb()
    const q = db.questions.find((x) => x.id === id)
    if (!q) throw new MockApiError(404, 'Không tìm thấy câu hỏi')
    const cat = getCategoryById(db, q.categoryId)!
    return {
      id: q.id,
      content: q.content,
      categoryId: q.categoryId,
      categoryName: cat.name,
      knowledgeArea: q.knowledgeArea,
      difficulty: q.difficulty,
      status: q.status,
      explanation: q.explanation,
      stepByStep: q.stepByStep,
      hint: q.hint,
      answers: getQuestionAnswers(db, q.id).map((a) => ({
        id: a.id,
        content: a.content,
        isCorrect: a.isCorrect,
        sortOrder: a.sortOrder,
      })),
      createdAt: q.createdAt,
      updatedAt: q.updatedAt,
    }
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
  }) => {
    await delay()
    const ts = nowIso()
    const id = genId('q')
    let created!: AdminQuestion
    mutateMockDb((d) => {
      if (!d.categories.find((c) => c.id === payload.categoryId)) {
        throw new MockApiError(404, 'Không tìm thấy chủ đề')
      }
      d.questions.push({
        id,
        content: payload.content,
        categoryId: payload.categoryId,
        knowledgeArea: payload.knowledgeArea ?? null,
        difficulty: (payload.difficulty ?? 'MEDIUM') as Difficulty,
        status: payload.status ?? 'DRAFT',
        type: 'MULTIPLE_CHOICE',
        explanation: payload.explanation ?? null,
        stepByStep: payload.stepByStep ?? null,
        hint: payload.hint ?? null,
        formula: null,
        createdAt: ts,
        updatedAt: ts,
      })
      payload.answers.forEach((a, i) => {
        d.answers.push({
          id: `${id}-ans-${i}`,
          questionId: id,
          content: a.content,
          isCorrect: a.isCorrect,
          sortOrder: i,
        })
      })
      recalcCategoryCounts(d, payload.categoryId)
      const q = d.questions.find((x) => x.id === id)!
      created = toAdminQuestion(d, q)
    })
    return created!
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
  ) => {
    await delay()
    let updated!: AdminQuestion
    mutateMockDb((d) => {
      const q = d.questions.find((x) => x.id === id)
      if (!q) throw new MockApiError(404, 'Không tìm thấy câu hỏi')
      const oldCatId = q.categoryId
      if (payload.content !== undefined) q.content = payload.content
      if (payload.categoryId !== undefined) q.categoryId = payload.categoryId
      if (payload.knowledgeArea !== undefined) q.knowledgeArea = payload.knowledgeArea
      if (payload.difficulty !== undefined) q.difficulty = payload.difficulty as typeof q.difficulty
      if (payload.explanation !== undefined) q.explanation = payload.explanation
      if (payload.stepByStep !== undefined) q.stepByStep = payload.stepByStep
      if (payload.hint !== undefined) q.hint = payload.hint
      if (payload.status !== undefined) q.status = payload.status
      q.updatedAt = nowIso()

      if (payload.answers) {
        d.answers = d.answers.filter((a) => a.questionId !== id)
        payload.answers.forEach((a, i) => {
          d.answers.push({
            id: `${id}-ans-${i}-${Date.now()}`,
            questionId: id,
            content: a.content,
            isCorrect: a.isCorrect,
            sortOrder: i,
          })
        })
      }

      recalcCategoryCounts(d, oldCatId)
      if (payload.categoryId) recalcCategoryCounts(d, payload.categoryId)
      updated = toAdminQuestion(d, q)
    })
    return updated!
  },

  deleteQuestion: async (id: string) => {
    await delay()
    mutateMockDb((d) => {
      const q = d.questions.find((x) => x.id === id)
      if (!q) throw new MockApiError(404, 'Không tìm thấy câu hỏi')
      d.questions = d.questions.filter((x) => x.id !== id)
      d.answers = d.answers.filter((a) => a.questionId !== id)
      d.bookmarks = d.bookmarks.filter((b) => b.questionId !== id)
      d.quizzes.forEach((quiz) => {
        quiz.questionIds = quiz.questionIds.filter((qId) => qId !== id)
        recalcQuizQuestionCount(d, quiz.id)
      })
      recalcCategoryCounts(d, q.categoryId)
    })
    return { success: true }
  },

  listQuizzes: async (params?: PaginationParams & { status?: string; isMockTest?: string }) => {
    await delay()
    const db = getMockDb()
    let items = db.quizzes
    if (params?.status) items = items.filter((q) => q.status === params.status)
    if (params?.isMockTest === 'true') items = items.filter((q) => q.isMockTest)
    if (params?.isMockTest === 'false') items = items.filter((q) => !q.isMockTest)
    return paginate(items.map((q) => toAdminQuiz(db, q)), params)
  },

  getQuiz: async (id: string): Promise<AdminQuizDetail> => {
    await delay()
    const db = getMockDb()
    const quiz = db.quizzes.find((q) => q.id === id)
    if (!quiz) throw new MockApiError(404, 'Không tìm thấy bài quiz')
    return toAdminQuizDetail(db, quiz)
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
  }) => {
    await delay()
    const ts = nowIso()
    const id = genId('quiz')
    const slug = payload.slug || slugify(payload.title)
    let created!: AdminQuizDetail
    mutateMockDb((d) => {
      if (!d.categories.find((c) => c.id === payload.categoryId)) {
        throw new MockApiError(404, 'Không tìm thấy chủ đề')
      }
      if (d.quizzes.some((q) => q.slug === slug)) {
        throw new MockApiError(409, 'Slug đã tồn tại')
      }
      const quiz = {
        id,
        title: payload.title,
        slug,
        description: payload.description ?? null,
        categoryId: payload.categoryId,
        difficulty: (payload.difficulty ?? 'MEDIUM') as Difficulty,
        estimatedTime: payload.estimatedTime ?? 20,
        timeLimit: payload.timeLimit ?? 30,
        isMockTest: payload.isMockTest ?? false,
        questionCount: payload.questionIds?.length ?? 0,
        status: payload.status ?? 'DRAFT',
        passingScore: payload.passingScore ?? 60,
        questionIds: payload.questionIds ?? [],
        updatedAt: ts,
      }
      d.quizzes.push(quiz)
      recalcCategoryCounts(d, payload.categoryId)
      created = toAdminQuizDetail(d, quiz)
    })
    return created!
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
  ) => {
    await delay()
    let updated!: AdminQuizDetail
    mutateMockDb((d) => {
      const quiz = d.quizzes.find((q) => q.id === id)
      if (!quiz) throw new MockApiError(404, 'Không tìm thấy bài quiz')
      const oldCat = quiz.categoryId
      Object.assign(quiz, payload, { updatedAt: nowIso() })
      recalcCategoryCounts(d, oldCat)
      if (payload.categoryId) recalcCategoryCounts(d, payload.categoryId)
      updated = toAdminQuizDetail(d, quiz)
    })
    return updated!
  },

  updateQuizStatus: async (id: string, status: AdminQuiz['status']) => {
    await delay()
    let updated!: AdminQuiz
    mutateMockDb((d) => {
      const quiz = d.quizzes.find((q) => q.id === id)
      if (!quiz) throw new MockApiError(404, 'Không tìm thấy bài quiz')
      quiz.status = status
      quiz.updatedAt = nowIso()
      recalcCategoryCounts(d, quiz.categoryId)
      updated = toAdminQuiz(d, quiz)
    })
    return updated!
  },

  setQuizQuestions: async (id: string, questionIds: string[]) => {
    await delay()
    let updated!: AdminQuizDetail
    mutateMockDb((d) => {
      const quiz = d.quizzes.find((q) => q.id === id)
      if (!quiz) throw new MockApiError(404, 'Không tìm thấy bài quiz')
      quiz.questionIds = questionIds
      recalcQuizQuestionCount(d, id)
      updated = toAdminQuizDetail(d, quiz)
    })
    return updated!
  },

  listAttempts: async (params?: PaginationParams & { status?: string }) => {
    await delay()
    const db = getMockDb()
    let items = db.attempts
    if (params?.status) items = items.filter((a) => a.status === params.status)
    const mapped = items
      .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
      .map((a) => {
        const user = db.users.find((u) => u.id === a.userId)!
        const quiz = db.quizzes.find((q) => q.id === a.quizId)!
        const result = db.results.find((r) => r.attemptId === a.id)
        return {
          id: a.id,
          status: a.status,
          startedAt: a.startedAt,
          completedAt: a.completedAt,
          timeSpent: a.timeSpent,
          user: {
            id: user.id,
            email: user.email,
            name: `${user.firstName} ${user.lastName}`,
          },
          quiz: {
            id: quiz.id,
            title: quiz.title,
            slug: quiz.slug,
            isMockTest: quiz.isMockTest,
          },
          result: result
            ? {
                rawScore: result.rawScore,
                accuracy: result.accuracy,
                scaledScore: result.scaledScore,
              }
            : null,
        }
      })
    return paginate(mapped, params)
  },

  listSettings: async (): Promise<AdminSetting[]> => {
    await delay()
    const db = getMockDb()
    return db.settings.map((s) => ({ ...s }))
  },

  updateSetting: async (key: string, value: string) => {
    await delay()
    let updated!: AdminSetting
    mutateMockDb((d) => {
      const setting = d.settings.find((s) => s.key === key)
      if (!setting) throw new MockApiError(404, 'Không tìm thấy cài đặt')
      setting.value = value
      setting.updatedAt = nowIso()
      updated = { ...setting }
    })
    return updated!
  },
}
