import { Difficulty } from '@prisma/client'
import { prisma } from '../config/database.js'
import { parsePagination, paginatedResponse } from '../utils/pagination.js'
import { AppError } from '../middlewares/errorHandler.js'

export class CategoryService {
  async findAll(query: Record<string, unknown>) {
    const { page, limit, skip, search, sortBy, sortOrder } = parsePagination(query)
    const difficulty = query.difficulty as Difficulty | undefined

    const where = {
      isActive: true,
      ...(search && {
        OR: [
          { name: { contains: search } },
          { description: { contains: search } },
        ],
      }),
      ...(difficulty && { difficulty }),
    }

    const orderBy = { [sortBy]: sortOrder } as Record<string, 'asc' | 'desc'>

    const [categories, total] = await Promise.all([
      prisma.category.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          _count: { select: { questions: true, quizzes: true } },
        },
      }),
      prisma.category.count({ where }),
    ])

    const data = categories.map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug,
      description: cat.description,
      icon: cat.icon,
      difficulty: cat.difficulty,
      estimatedTime: cat.estimatedTime,
      questionCount: cat._count.questions,
      quizCount: cat._count.quizzes,
      sortOrder: cat.sortOrder,
    }))

    return paginatedResponse(data, total, page, limit)
  }

  async findBySlug(slug: string) {
    const category = await prisma.category.findUnique({
      where: { slug, isActive: true },
      include: {
        _count: { select: { questions: true, quizzes: true } },
        quizzes: {
          where: { status: 'PUBLISHED' },
          select: {
            id: true,
            title: true,
            slug: true,
            difficulty: true,
            questionCount: true,
            estimatedTime: true,
            isMockTest: true,
          },
        },
      },
    })

    if (!category) {
      throw new AppError(404, 'Category not found')
    }

    return {
      id: category.id,
      name: category.name,
      slug: category.slug,
      description: category.description,
      icon: category.icon,
      difficulty: category.difficulty,
      estimatedTime: category.estimatedTime,
      questionCount: category._count.questions,
      quizCount: category._count.quizzes,
      quizzes: category.quizzes,
    }
  }

  async getStats(userId: string, categoryId: string) {
    const category = await prisma.category.findUnique({ where: { id: categoryId } })
    if (!category) {
      throw new AppError(404, 'Category not found')
    }

    const attempts = await prisma.quizAttempt.findMany({
      where: {
        userId,
        status: 'COMPLETED',
        quiz: { categoryId },
      },
      include: { result: true },
    })

    const totalAttempts = attempts.length
    const avgAccuracy =
      totalAttempts > 0
        ? attempts.reduce((sum, a) => sum + (a.result?.accuracy ?? 0), 0) / totalAttempts
        : 0

    const answeredQuestions = await prisma.userAnswer.count({
      where: {
        attempt: { userId },
        question: { categoryId },
      },
    })

    const correctAnswers = await prisma.userAnswer.count({
      where: {
        attempt: { userId },
        question: { categoryId },
        isCorrect: true,
      },
    })

    const accuracy = answeredQuestions > 0 ? (correctAnswers / answeredQuestions) * 100 : 0

    return {
      categoryId,
      progress: Math.min(100, Math.round((answeredQuestions / Math.max(category.questionCount, 1)) * 100)),
      accuracy: Math.round(accuracy * 10) / 10,
      avgQuizAccuracy: Math.round(avgAccuracy * 10) / 10,
      totalAttempts,
      questionsAnswered: answeredQuestions,
    }
  }
}

export const categoryService = new CategoryService()
