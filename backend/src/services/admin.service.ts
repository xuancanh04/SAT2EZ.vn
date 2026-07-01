import {
  Difficulty,
  QuestionStatus,
  QuestionType,
  QuizStatus,
  UserRoleName,
} from '@prisma/client'
import { prisma } from '../config/database.js'
import { AppError } from '../middlewares/errorHandler.js'
import { parsePagination, paginatedResponse } from '../utils/pagination.js'
import { uniqueSlug } from '../utils/slugify.js'

async function syncCategoryQuestionCount(categoryId: string) {
  const count = await prisma.question.count({ where: { categoryId } })
  await prisma.category.update({ where: { id: categoryId }, data: { questionCount: count } })
}

async function syncQuizQuestionCount(quizId: string) {
  const count = await prisma.quizQuestion.count({ where: { quizId } })
  await prisma.quiz.update({ where: { id: quizId }, data: { questionCount: count } })
}

function mapQuizListItem(
  q: {
    id: string
    title: string
    slug: string
    status: QuizStatus
    isMockTest: boolean
    difficulty: Difficulty
    updatedAt: Date
    category: { name: string; slug: string }
    _count: { quizQuestions: number; attempts: number }
  },
) {
  return {
    id: q.id,
    title: q.title,
    slug: q.slug,
    status: q.status,
    isMockTest: q.isMockTest,
    difficulty: q.difficulty,
    questionCount: q._count.quizQuestions,
    attemptCount: q._count.attempts,
    categoryName: q.category.name,
    categorySlug: q.category.slug,
    updatedAt: q.updatedAt.toISOString(),
  }
}

function mapQuestionItem(q: {
  id: string
  content: string
  difficulty: Difficulty
  status: QuestionStatus
  knowledgeArea: string | null
  createdAt: Date
  updatedAt: Date
  category: { name: string; slug: string }
  _count: { answers: number; quizQuestions: number }
}) {
  return {
    id: q.id,
    content: q.content,
    difficulty: q.difficulty,
    status: q.status,
    knowledgeArea: q.knowledgeArea,
    categoryName: q.category.name,
    categorySlug: q.category.slug,
    answerCount: q._count.answers,
    quizCount: q._count.quizQuestions,
    createdAt: q.createdAt.toISOString(),
    updatedAt: q.updatedAt.toISOString(),
  }
}

export class AdminService {
  async getStats() {
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const [
      totalUsers,
      activeUsers,
      students,
      admins,
      totalCategories,
      activeCategories,
      totalQuestions,
      publishedQuestions,
      totalQuizzes,
      draftQuizzes,
      publishedQuizzes,
      archivedQuizzes,
      totalAttempts,
      attemptsToday,
      completedAttempts,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isActive: true } }),
      prisma.user.count({ where: { role: { name: 'STUDENT' } } }),
      prisma.user.count({ where: { role: { name: 'ADMIN' } } }),
      prisma.category.count(),
      prisma.category.count({ where: { isActive: true } }),
      prisma.question.count(),
      prisma.question.count({ where: { status: QuestionStatus.PUBLISHED } }),
      prisma.quiz.count(),
      prisma.quiz.count({ where: { status: QuizStatus.DRAFT } }),
      prisma.quiz.count({ where: { status: QuizStatus.PUBLISHED } }),
      prisma.quiz.count({ where: { status: QuizStatus.ARCHIVED } }),
      prisma.quizAttempt.count(),
      prisma.quizAttempt.count({ where: { startedAt: { gte: today } } }),
      prisma.quizAttempt.count({ where: { status: 'COMPLETED' } }),
    ])

    return {
      totalUsers,
      activeUsers,
      students,
      admins,
      totalCategories,
      activeCategories,
      totalQuestions,
      publishedQuestions,
      totalQuizzes,
      quizzesByStatus: {
        draft: draftQuizzes,
        published: publishedQuizzes,
        archived: archivedQuizzes,
      },
      totalAttempts,
      attemptsToday,
      completedAttempts,
    }
  }

  // ─── Users ───────────────────────────────────────────────────────────────

  async listUsers(query: Record<string, unknown>) {
    const { page, limit, skip, search, sortBy, sortOrder } = parsePagination(query)

    const where = search
      ? {
          OR: [
            { email: { contains: search } },
            { firstName: { contains: search } },
            { lastName: { contains: search } },
          ],
        }
      : {}

    const orderBy = { [sortBy]: sortOrder } as Record<string, 'asc' | 'desc'>

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          isActive: true,
          createdAt: true,
          role: { select: { name: true } },
        },
      }),
      prisma.user.count({ where }),
    ])

    const data = users.map((u) => ({
      id: u.id,
      email: u.email,
      firstName: u.firstName,
      lastName: u.lastName,
      isActive: u.isActive,
      role: u.role.name,
      createdAt: u.createdAt.toISOString(),
    }))

    return paginatedResponse(data, total, page, limit)
  }

  async updateUser(
    userId: string,
    actingAdminId: string,
    data: { isActive?: boolean; role?: UserRoleName },
  ) {
    if (userId === actingAdminId) {
      if (data.isActive === false) {
        throw new AppError(400, 'Không thể tự vô hiệu hóa tài khoản của bạn')
      }
      if (data.role && data.role !== 'ADMIN') {
        throw new AppError(400, 'Không thể tự hạ quyền admin của bạn')
      }
    }

    const existing = await prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    })
    if (!existing) throw new AppError(404, 'Không tìm thấy người dùng')

    const updateData: { isActive?: boolean; roleId?: string } = {}
    if (data.isActive !== undefined) updateData.isActive = data.isActive
    if (data.role) {
      const role = await prisma.role.findUnique({ where: { name: data.role } })
      if (!role) throw new AppError(400, 'Vai trò không hợp lệ')
      updateData.roleId = role.id
    }

    const user = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        isActive: true,
        createdAt: true,
        role: { select: { name: true } },
      },
    })

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      isActive: user.isActive,
      role: user.role.name,
      createdAt: user.createdAt.toISOString(),
    }
  }

  // ─── Categories ──────────────────────────────────────────────────────────

  async listCategories(query: Record<string, unknown>) {
    const { page, limit, skip, search, sortBy, sortOrder } = parsePagination(query)
    const isActive =
      query.isActive === 'true' ? true : query.isActive === 'false' ? false : undefined

    const where = {
      ...(search && {
        OR: [{ name: { contains: search } }, { slug: { contains: search } }],
      }),
      ...(isActive !== undefined && { isActive }),
    }

    const orderBy = { [sortBy]: sortOrder } as Record<string, 'asc' | 'desc'>

    const [categories, total] = await Promise.all([
      prisma.category.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: { _count: { select: { questions: true, quizzes: true } } },
      }),
      prisma.category.count({ where }),
    ])

    const data = categories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      difficulty: c.difficulty,
      estimatedTime: c.estimatedTime,
      questionCount: c._count.questions,
      quizCount: c._count.quizzes,
      sortOrder: c.sortOrder,
      isActive: c.isActive,
      updatedAt: c.updatedAt.toISOString(),
    }))

    return paginatedResponse(data, total, page, limit)
  }

  async listAllCategories() {
    const categories = await prisma.category.findMany({
      orderBy: { sortOrder: 'asc' },
      select: { id: true, name: true, slug: true, isActive: true },
    })
    return categories
  }

  async createCategory(data: {
    name: string
    slug?: string
    description?: string
    icon?: string
    difficulty?: Difficulty
    estimatedTime?: number
    sortOrder?: number
  }) {
    const slug = data.slug
      ? data.slug
      : await uniqueSlug(data.name, async (s) => !!(await prisma.category.findUnique({ where: { slug: s } })))

    const category = await prisma.category.create({
      data: {
        name: data.name,
        slug,
        description: data.description,
        icon: data.icon,
        difficulty: data.difficulty ?? Difficulty.MEDIUM,
        estimatedTime: data.estimatedTime ?? 30,
        sortOrder: data.sortOrder ?? 0,
      },
      include: { _count: { select: { questions: true, quizzes: true } } },
    })

    return {
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      difficulty: category.difficulty,
      estimatedTime: category.estimatedTime,
      questionCount: category._count.questions,
      quizCount: category._count.quizzes,
      sortOrder: category.sortOrder,
      isActive: category.isActive,
      updatedAt: category.updatedAt.toISOString(),
    }
  }

  async updateCategory(
    id: string,
    data: {
      name?: string
      slug?: string
      description?: string
      icon?: string
      difficulty?: Difficulty
      estimatedTime?: number
      sortOrder?: number
      isActive?: boolean
    },
  ) {
    const existing = await prisma.category.findUnique({ where: { id } })
    if (!existing) throw new AppError(404, 'Không tìm thấy danh mục')

    if (data.slug && data.slug !== existing.slug) {
      const taken = await prisma.category.findUnique({ where: { slug: data.slug } })
      if (taken) throw new AppError(400, 'Slug đã tồn tại')
    }

    const category = await prisma.category.update({
      where: { id },
      data,
      include: { _count: { select: { questions: true, quizzes: true } } },
    })

    return {
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      difficulty: category.difficulty,
      estimatedTime: category.estimatedTime,
      questionCount: category._count.questions,
      quizCount: category._count.quizzes,
      sortOrder: category.sortOrder,
      isActive: category.isActive,
      updatedAt: category.updatedAt.toISOString(),
    }
  }

  // ─── Questions ───────────────────────────────────────────────────────────

  async listQuestions(query: Record<string, unknown>) {
    const { page, limit, skip, search, sortBy, sortOrder } = parsePagination(query)
    const categoryId = query.categoryId as string | undefined
    const status = query.status as QuestionStatus | undefined
    const difficulty = query.difficulty as Difficulty | undefined

    const where = {
      ...(search && { content: { contains: search } }),
      ...(categoryId && { categoryId }),
      ...(status && { status }),
      ...(difficulty && { difficulty }),
    }

    const orderBy = { [sortBy]: sortOrder } as Record<string, 'asc' | 'desc'>

    const [questions, total] = await Promise.all([
      prisma.question.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          category: { select: { name: true, slug: true } },
          _count: { select: { answers: true, quizQuestions: true } },
        },
      }),
      prisma.question.count({ where }),
    ])

    return paginatedResponse(questions.map(mapQuestionItem), total, page, limit)
  }

  async getQuestion(id: string) {
    const question = await prisma.question.findUnique({
      where: { id },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        answers: { orderBy: { sortOrder: 'asc' } },
      },
    })
    if (!question) throw new AppError(404, 'Không tìm thấy câu hỏi')

    return {
      id: question.id,
      content: question.content,
      categoryId: question.categoryId,
      categoryName: question.category.name,
      knowledgeArea: question.knowledgeArea,
      difficulty: question.difficulty,
      status: question.status,
      explanation: question.explanation,
      stepByStep: question.stepByStep,
      hint: question.hint,
      answers: question.answers.map((a) => ({
        id: a.id,
        content: a.content,
        isCorrect: a.isCorrect,
        sortOrder: a.sortOrder,
      })),
      createdAt: question.createdAt.toISOString(),
      updatedAt: question.updatedAt.toISOString(),
    }
  }

  async createQuestion(data: {
    content: string
    categoryId: string
    knowledgeArea?: string
    difficulty?: Difficulty
    explanation?: string
    stepByStep?: string
    hint?: string
    status?: QuestionStatus
    answers: { content: string; isCorrect: boolean }[]
  }) {
    const category = await prisma.category.findUnique({ where: { id: data.categoryId } })
    if (!category) throw new AppError(400, 'Danh mục không tồn tại')

    const correctCount = data.answers.filter((a) => a.isCorrect).length
    if (correctCount !== 1) {
      throw new AppError(400, 'Phải có đúng một đáp án đúng')
    }

    const question = await prisma.question.create({
      data: {
        content: data.content,
        categoryId: data.categoryId,
        knowledgeArea: data.knowledgeArea,
        difficulty: data.difficulty ?? Difficulty.MEDIUM,
        explanation: data.explanation,
        stepByStep: data.stepByStep,
        hint: data.hint,
        status: data.status ?? QuestionStatus.DRAFT,
        type: QuestionType.MULTIPLE_CHOICE,
        answers: {
          create: data.answers.map((a, i) => ({
            content: a.content,
            isCorrect: a.isCorrect,
            sortOrder: i,
          })),
        },
      },
      include: {
        category: { select: { name: true, slug: true } },
        _count: { select: { answers: true, quizQuestions: true } },
      },
    })

    await syncCategoryQuestionCount(data.categoryId)

    return mapQuestionItem(question)
  }

  async updateQuestion(
    id: string,
    data: {
      content?: string
      categoryId?: string
      knowledgeArea?: string
      difficulty?: Difficulty
      explanation?: string
      stepByStep?: string
      hint?: string
      status?: QuestionStatus
      answers?: { content: string; isCorrect: boolean }[]
    },
  ) {
    const existing = await prisma.question.findUnique({ where: { id } })
    if (!existing) throw new AppError(404, 'Không tìm thấy câu hỏi')

    if (data.categoryId) {
      const category = await prisma.category.findUnique({ where: { id: data.categoryId } })
      if (!category) throw new AppError(400, 'Danh mục không tồn tại')
    }

    if (data.answers) {
      const correctCount = data.answers.filter((a) => a.isCorrect).length
      if (correctCount !== 1) {
        throw new AppError(400, 'Phải có đúng một đáp án đúng')
      }
      await prisma.answer.deleteMany({ where: { questionId: id } })
      await prisma.answer.createMany({
        data: data.answers.map((a, i) => ({
          questionId: id,
          content: a.content,
          isCorrect: a.isCorrect,
          sortOrder: i,
        })),
      })
    }

    const { answers: _answers, ...updateFields } = data
    const question = await prisma.question.update({
      where: { id },
      data: updateFields,
      include: {
        category: { select: { name: true, slug: true } },
        _count: { select: { answers: true, quizQuestions: true } },
      },
    })

    if (data.categoryId && data.categoryId !== existing.categoryId) {
      await syncCategoryQuestionCount(existing.categoryId)
      await syncCategoryQuestionCount(data.categoryId)
    }

    return mapQuestionItem(question)
  }

  async deleteQuestion(id: string) {
    const existing = await prisma.question.findUnique({
      where: { id },
      include: { _count: { select: { quizQuestions: true } } },
    })
    if (!existing) throw new AppError(404, 'Không tìm thấy câu hỏi')

    const inAttempts = await prisma.userAnswer.count({ where: { questionId: id } })
    if (inAttempts > 0) {
      throw new AppError(400, 'Không thể xóa câu hỏi đã có trong lịch sử làm bài')
    }

    await prisma.quizQuestion.deleteMany({ where: { questionId: id } })
    await prisma.bookmark.deleteMany({ where: { questionId: id } })
    await prisma.question.delete({ where: { id } })
    await syncCategoryQuestionCount(existing.categoryId)

    return { success: true }
  }

  // ─── Quizzes ─────────────────────────────────────────────────────────────

  async listQuizzes(query: Record<string, unknown>) {
    const { page, limit, skip, search, sortBy, sortOrder } = parsePagination(query)
    const status = query.status as QuizStatus | undefined
    const isMockTest =
      query.isMockTest === 'true' ? true : query.isMockTest === 'false' ? false : undefined

    const where = {
      ...(search && {
        OR: [{ title: { contains: search } }, { slug: { contains: search } }],
      }),
      ...(status && { status }),
      ...(isMockTest !== undefined && { isMockTest }),
    }

    const orderBy = { [sortBy]: sortOrder } as Record<string, 'asc' | 'desc'>

    const [quizzes, total] = await Promise.all([
      prisma.quiz.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          category: { select: { name: true, slug: true } },
          _count: { select: { quizQuestions: true, attempts: true } },
        },
      }),
      prisma.quiz.count({ where }),
    ])

    return paginatedResponse(quizzes.map(mapQuizListItem), total, page, limit)
  }

  async getQuiz(id: string) {
    const quiz = await prisma.quiz.findUnique({
      where: { id },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        quizQuestions: {
          orderBy: { sortOrder: 'asc' },
          include: {
            question: {
              select: {
                id: true,
                content: true,
                difficulty: true,
                status: true,
                knowledgeArea: true,
              },
            },
          },
        },
        _count: { select: { attempts: true } },
      },
    })
    if (!quiz) throw new AppError(404, 'Không tìm thấy bài luyện tập')

    return {
      id: quiz.id,
      title: quiz.title,
      slug: quiz.slug,
      description: quiz.description,
      categoryId: quiz.categoryId,
      categoryName: quiz.category.name,
      difficulty: quiz.difficulty,
      estimatedTime: quiz.estimatedTime,
      timeLimit: quiz.timeLimit,
      isMockTest: quiz.isMockTest,
      status: quiz.status,
      passingScore: quiz.passingScore,
      attemptCount: quiz._count.attempts,
      questions: quiz.quizQuestions.map((qq) => ({
        id: qq.question.id,
        sortOrder: qq.sortOrder,
        content: qq.question.content,
        difficulty: qq.question.difficulty,
        status: qq.question.status,
        knowledgeArea: qq.question.knowledgeArea,
      })),
      updatedAt: quiz.updatedAt.toISOString(),
    }
  }

  async createQuiz(data: {
    title: string
    slug?: string
    description?: string
    categoryId: string
    difficulty?: Difficulty
    estimatedTime?: number
    timeLimit?: number | null
    isMockTest?: boolean
    status?: QuizStatus
    passingScore?: number | null
    questionIds?: string[]
  }) {
    const category = await prisma.category.findUnique({ where: { id: data.categoryId } })
    if (!category) throw new AppError(400, 'Danh mục không tồn tại')

    const slug = data.slug
      ? data.slug
      : await uniqueSlug(data.title, async (s) => !!(await prisma.quiz.findUnique({ where: { slug: s } })))

    const quiz = await prisma.quiz.create({
      data: {
        title: data.title,
        slug,
        description: data.description,
        categoryId: data.categoryId,
        difficulty: data.difficulty ?? Difficulty.MEDIUM,
        estimatedTime: data.estimatedTime ?? 60,
        timeLimit: data.timeLimit ?? null,
        isMockTest: data.isMockTest ?? false,
        status: data.status ?? QuizStatus.DRAFT,
        passingScore: data.passingScore ?? null,
      },
    })

    if (data.questionIds?.length) {
      await this.setQuizQuestions(quiz.id, data.questionIds)
    }

    return this.getQuiz(quiz.id)
  }

  async updateQuiz(
    id: string,
    data: {
      title?: string
      slug?: string
      description?: string
      categoryId?: string
      difficulty?: Difficulty
      estimatedTime?: number
      timeLimit?: number | null
      isMockTest?: boolean
      status?: QuizStatus
      passingScore?: number | null
    },
  ) {
    const existing = await prisma.quiz.findUnique({ where: { id } })
    if (!existing) throw new AppError(404, 'Không tìm thấy bài luyện tập')

    if (data.slug && data.slug !== existing.slug) {
      const taken = await prisma.quiz.findUnique({ where: { slug: data.slug } })
      if (taken) throw new AppError(400, 'Slug đã tồn tại')
    }

    if (data.categoryId) {
      const category = await prisma.category.findUnique({ where: { id: data.categoryId } })
      if (!category) throw new AppError(400, 'Danh mục không tồn tại')
    }

    await prisma.quiz.update({ where: { id }, data })
    return this.getQuiz(id)
  }

  async updateQuizStatus(quizId: string, status: QuizStatus) {
    const existing = await prisma.quiz.findUnique({ where: { id: quizId } })
    if (!existing) throw new AppError(404, 'Không tìm thấy bài luyện tập')

    const quiz = await prisma.quiz.update({
      where: { id: quizId },
      data: { status },
      include: {
        category: { select: { name: true, slug: true } },
        _count: { select: { quizQuestions: true, attempts: true } },
      },
    })

    return mapQuizListItem(quiz)
  }

  async setQuizQuestions(quizId: string, questionIds: string[]) {
    const quiz = await prisma.quiz.findUnique({ where: { id: quizId } })
    if (!quiz) throw new AppError(404, 'Không tìm thấy bài luyện tập')

    const questions = await prisma.question.findMany({
      where: { id: { in: questionIds } },
      select: { id: true },
    })
    if (questions.length !== questionIds.length) {
      throw new AppError(400, 'Một hoặc nhiều câu hỏi không tồn tại')
    }

    await prisma.quizQuestion.deleteMany({ where: { quizId } })
    if (questionIds.length > 0) {
      await prisma.quizQuestion.createMany({
        data: questionIds.map((questionId, i) => ({
          quizId,
          questionId,
          sortOrder: i,
        })),
      })
    }
    await syncQuizQuestionCount(quizId)

    return this.getQuiz(quizId)
  }

  // ─── Attempts ────────────────────────────────────────────────────────────

  async listAttempts(query: Record<string, unknown>) {
    const { page, limit, skip, sortOrder } = parsePagination(query)
    const status = query.status as string | undefined
    const allowedSort = ['startedAt', 'completedAt', 'status'] as const
    const requestedSort = typeof query.sortBy === 'string' ? query.sortBy : 'startedAt'
    const sortBy = allowedSort.includes(requestedSort as (typeof allowedSort)[number])
      ? requestedSort
      : 'startedAt'

    const where = status ? { status: status as 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED' } : {}

    const orderBy = { [sortBy]: sortOrder } as Record<string, 'asc' | 'desc'>

    const [attempts, total] = await Promise.all([
      prisma.quizAttempt.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          user: { select: { id: true, email: true, firstName: true, lastName: true } },
          quiz: { select: { id: true, title: true, slug: true, isMockTest: true } },
          result: { select: { rawScore: true, accuracy: true, scaledScore: true } },
        },
      }),
      prisma.quizAttempt.count({ where }),
    ])

    const data = attempts.map((a) => ({
      id: a.id,
      status: a.status,
      startedAt: a.startedAt.toISOString(),
      completedAt: a.completedAt?.toISOString() ?? null,
      timeSpent: a.timeSpent,
      user: {
        id: a.user.id,
        email: a.user.email,
        name: `${a.user.firstName} ${a.user.lastName}`,
      },
      quiz: {
        id: a.quiz.id,
        title: a.quiz.title,
        slug: a.quiz.slug,
        isMockTest: a.quiz.isMockTest,
      },
      result: a.result
        ? {
            rawScore: a.result.rawScore,
            accuracy: a.result.accuracy,
            scaledScore: a.result.scaledScore,
          }
        : null,
    }))

    return paginatedResponse(data, total, page, limit)
  }

  // ─── Settings ────────────────────────────────────────────────────────────

  async listSettings() {
    const settings = await prisma.setting.findMany({ orderBy: [{ group: 'asc' }, { key: 'asc' }] })
    return settings.map((s) => ({
      id: s.id,
      key: s.key,
      value: s.value,
      type: s.type,
      group: s.group,
      updatedAt: s.updatedAt.toISOString(),
    }))
  }

  async updateSetting(key: string, value: string) {
    const existing = await prisma.setting.findUnique({ where: { key } })
    if (!existing) throw new AppError(404, 'Không tìm thấy cài đặt')

    if (existing.type === 'boolean' && !['true', 'false'].includes(value)) {
      throw new AppError(400, 'Giá trị boolean phải là true hoặc false')
    }
    if (existing.type === 'number' && Number.isNaN(Number(value))) {
      throw new AppError(400, 'Giá trị phải là số')
    }

    const setting = await prisma.setting.update({
      where: { key },
      data: { value },
    })

    return {
      id: setting.id,
      key: setting.key,
      value: setting.value,
      type: setting.type,
      group: setting.group,
      updatedAt: setting.updatedAt.toISOString(),
    }
  }
}

export const adminService = new AdminService()
