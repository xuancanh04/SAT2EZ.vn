import { QuizStatus } from '@prisma/client'
import { prisma } from '../config/database.js'
import { parsePagination, paginatedResponse } from '../utils/pagination.js'
import { AppError } from '../middlewares/errorHandler.js'

export class QuizService {
  async findAll(query: Record<string, unknown>) {
    const { page, limit, skip, search, sortBy, sortOrder } = parsePagination(query)
    const isMockTest = query.isMockTest === 'true' ? true : query.isMockTest === 'false' ? false : undefined
    const categoryId = typeof query.categoryId === 'string' ? query.categoryId : undefined
    const difficulty = typeof query.difficulty === 'string' ? query.difficulty : undefined

    const where = {
      status: QuizStatus.PUBLISHED,
      ...(isMockTest !== undefined && { isMockTest }),
      ...(categoryId && { categoryId }),
      ...(difficulty && { difficulty: difficulty as never }),
      ...(search && {
        OR: [
          { title: { contains: search } },
          { description: { contains: search } },
        ],
      }),
    }

    const orderBy = { [sortBy]: sortOrder } as Record<string, 'asc' | 'desc'>

    const [quizzes, total] = await Promise.all([
      prisma.quiz.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: {
          category: { select: { id: true, name: true, slug: true } },
        },
      }),
      prisma.quiz.count({ where }),
    ])

    const data = quizzes.map((quiz) => ({
      id: quiz.id,
      title: quiz.title,
      slug: quiz.slug,
      description: quiz.description,
      difficulty: quiz.difficulty,
      questionCount: quiz.questionCount,
      estimatedTime: quiz.estimatedTime,
      timeLimit: quiz.timeLimit,
      isMockTest: quiz.isMockTest,
      category: quiz.category,
    }))

    return paginatedResponse(data, total, page, limit)
  }

  async findBySlug(slug: string) {
    const quiz = await prisma.quiz.findFirst({
      where: { slug, status: QuizStatus.PUBLISHED },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        quizQuestions: {
          orderBy: { sortOrder: 'asc' },
          include: {
            question: {
              include: {
                answers: { orderBy: { sortOrder: 'asc' } },
              },
            },
          },
        },
      },
    })

    if (!quiz) {
      throw new AppError(404, 'Không tìm thấy bài luyện tập')
    }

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
      category: quiz.category,
      questions: quiz.quizQuestions.map((qq) => ({
        id: qq.question.id,
        content: qq.question.content,
        type: qq.question.type,
        difficulty: qq.question.difficulty,
        imageUrl: qq.question.imageUrl,
        answers: qq.question.answers.map((a) => ({
          id: a.id,
          content: a.content,
        })),
      })),
    }
  }
}

export const quizService = new QuizService()
