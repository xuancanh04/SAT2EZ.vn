import { AttemptStatus } from '@prisma/client'
import { prisma } from '../config/database.js'
import { AppError } from '../middlewares/errorHandler.js'
import { parsePagination, paginatedResponse } from '../utils/pagination.js'

function calcScaledScore(correct: number, total: number) {
  return Math.round(400 + (correct / total) * 400)
}

export class AttemptService {
  async start(userId: string, quizSlug: string) {
    const quiz = await prisma.quiz.findFirst({
      where: { slug: quizSlug, status: 'PUBLISHED' },
      include: {
        quizQuestions: {
          orderBy: { sortOrder: 'asc' },
          include: {
            question: {
              include: { answers: { orderBy: { sortOrder: 'asc' }, select: { id: true, content: true, sortOrder: true } } },
            },
          },
        },
      },
    })
    if (!quiz) throw new AppError(404, 'Không tìm thấy bài luyện tập')

    const existing = await prisma.quizAttempt.findFirst({
      where: { userId, quizId: quiz.id, status: AttemptStatus.IN_PROGRESS },
      include: { userAnswers: true },
    })

    if (existing) {
      return this.formatAttempt(
        existing.id,
        quiz,
        existing.userAnswers,
        existing.currentIndex,
        existing.flaggedIds as string[] | null,
        existing.startedAt,
      )
    }

    const attempt = await prisma.quizAttempt.create({
      data: { userId, quizId: quiz.id, status: AttemptStatus.IN_PROGRESS },
    })

    return this.formatAttempt(attempt.id, quiz, [], 0, [], attempt.startedAt)
  }

  async saveAnswer(userId: string, attemptId: string, data: {
    questionId: string
    answerId?: string
    numericAnswer?: string
    isFlagged?: boolean
    currentIndex?: number
  }) {
    const attempt = await this.getUserAttempt(userId, attemptId)

    const question = await prisma.question.findUnique({
      where: { id: data.questionId },
      include: { answers: true },
    })
    if (!question) throw new AppError(404, 'Không tìm thấy câu hỏi')

    const correctAnswer = question.answers.find((a) => a.isCorrect)
    const isCorrect = data.answerId ? data.answerId === correctAnswer?.id : null

    await prisma.userAnswer.upsert({
      where: { attemptId_questionId: { attemptId, questionId: data.questionId } },
      update: {
        answerId: data.answerId ?? null,
        numericAnswer: data.numericAnswer ?? null,
        isCorrect,
        isFlagged: data.isFlagged ?? false,
        answeredAt: new Date(),
      },
      create: {
        attemptId,
        questionId: data.questionId,
        answerId: data.answerId ?? null,
        numericAnswer: data.numericAnswer ?? null,
        isCorrect,
        isFlagged: data.isFlagged ?? false,
      },
    })

    const flaggedIds = data.isFlagged !== undefined
      ? await this.updateFlagged(attempt, data.questionId, data.isFlagged)
      : (attempt.flaggedIds as string[] | null) ?? []

    if (data.currentIndex !== undefined) {
      await prisma.quizAttempt.update({
        where: { id: attemptId },
        data: { currentIndex: data.currentIndex, flaggedIds },
      })
    }

    return { saved: true }
  }

  async submit(userId: string, attemptId: string) {
    const attempt = await this.getUserAttempt(userId, attemptId)
    if (attempt.status === AttemptStatus.COMPLETED) {
      throw new AppError(400, 'Bài làm đã được nộp')
    }

    const quiz = await prisma.quiz.findUnique({
      where: { id: attempt.quizId },
      include: {
        quizQuestions: { include: { question: { include: { answers: true, category: true } } } },
      },
    })
    if (!quiz) throw new AppError(404, 'Không tìm thấy bài luyện tập')

    const userAnswers = await prisma.userAnswer.findMany({ where: { attemptId } })
    const totalQuestions = quiz.quizQuestions.length
    let correctCount = 0
    let wrongCount = 0
    let skippedCount = 0

    for (const qq of quiz.quizQuestions) {
      const ua = userAnswers.find((a) => a.questionId === qq.questionId)
      if (!ua || !ua.answerId) {
        skippedCount++
      } else if (ua.isCorrect) {
        correctCount++
      } else {
        wrongCount++
      }
    }

    const timeSpent = Math.round((Date.now() - attempt.startedAt.getTime()) / 1000)
    const accuracy = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0
    const scaledScore = calcScaledScore(correctCount, totalQuestions)

    await prisma.quizAttempt.update({
      where: { id: attemptId },
      data: { status: AttemptStatus.COMPLETED, completedAt: new Date(), timeSpent },
    })

    const result = await prisma.result.upsert({
      where: { attemptId },
      update: { correctCount, wrongCount, skippedCount, accuracy, scaledScore, completionTime: timeSpent },
      create: {
        attemptId,
        scaledScore,
        rawScore: correctCount,
        totalQuestions,
        correctCount,
        wrongCount,
        skippedCount,
        accuracy,
        completionTime: timeSpent,
        predictedScore: scaledScore + 15,
        weakTopics: ['Phần trăm'],
        strongTopics: ['Đại số'],
        categoryBreakdown: { [quiz.categoryId]: accuracy },
      },
    })

    return { resultId: result.id, ...result, attemptId }
  }

  async getHistory(userId: string, query: Record<string, unknown>) {
    const { page, limit, skip } = parsePagination(query)

    const [attempts, total] = await Promise.all([
      prisma.quizAttempt.findMany({
        where: { userId, status: AttemptStatus.COMPLETED },
        skip,
        take: limit,
        orderBy: { completedAt: 'desc' },
        include: {
          quiz: { select: { title: true, slug: true, isMockTest: true } },
          result: true,
        },
      }),
      prisma.quizAttempt.count({ where: { userId, status: AttemptStatus.COMPLETED } }),
    ])

    const data = attempts.map((a) => ({
      id: a.id,
      quizTitle: a.quiz.title,
      quizSlug: a.quiz.slug,
      isMockTest: a.quiz.isMockTest,
      completedAt: a.completedAt?.toISOString(),
      timeSpent: a.timeSpent,
      scaledScore: a.result?.scaledScore,
      accuracy: a.result?.accuracy,
      correctCount: a.result?.correctCount,
      totalQuestions: a.result?.totalQuestions,
    }))

    return paginatedResponse(data, total, page, limit)
  }

  async getReview(userId: string, attemptId: string) {
    const attempt = await prisma.quizAttempt.findFirst({
      where: { id: attemptId, userId, status: AttemptStatus.COMPLETED },
      include: {
        quiz: { select: { title: true, slug: true } },
        result: true,
        userAnswers: {
          include: {
            question: { include: { answers: true, category: true } },
            answer: true,
          },
        },
      },
    })
    if (!attempt) throw new AppError(404, 'Không tìm thấy bài làm')

    const questions = attempt.userAnswers.map((ua) => {
      const correct = ua.question.answers.find((a) => a.isCorrect)
      return {
        id: ua.question.id,
        content: ua.question.content,
        knowledgeArea: ua.question.knowledgeArea,
        difficulty: ua.question.difficulty,
        explanation: ua.question.explanation,
        stepByStep: ua.question.stepByStep,
        formula: ua.question.formula,
        studentAnswer: ua.answer?.content ?? ua.numericAnswer ?? null,
        correctAnswer: correct?.content ?? null,
        isCorrect: ua.isCorrect,
        isFlagged: ua.isFlagged,
        answers: ua.question.answers.map((a) => ({ id: a.id, content: a.content, isCorrect: a.isCorrect })),
      }
    })

    return {
      attemptId: attempt.id,
      quizTitle: attempt.quiz.title,
      result: attempt.result,
      questions,
    }
  }

  async getResult(userId: string, attemptId: string) {
    const attempt = await prisma.quizAttempt.findFirst({
      where: { id: attemptId, userId },
      include: {
        quiz: { select: { title: true, slug: true, isMockTest: true } },
        result: true,
      },
    })
    if (!attempt?.result) throw new AppError(404, 'Không tìm thấy kết quả')

    const { attemptId: _aid, ...resultData } = attempt.result
    return {
      ...resultData,
      attemptId: attempt.id,
      quizTitle: attempt.quiz.title,
      quizSlug: attempt.quiz.slug,
      isMockTest: attempt.quiz.isMockTest,
      completedAt: attempt.completedAt?.toISOString(),
      weakTopics: attempt.result.weakTopics as string[],
      strongTopics: attempt.result.strongTopics as string[],
      categoryBreakdown: attempt.result.categoryBreakdown as Record<string, number>,
    }
  }

  private async getUserAttempt(userId: string, attemptId: string) {
    const attempt = await prisma.quizAttempt.findFirst({ where: { id: attemptId, userId } })
    if (!attempt) throw new AppError(404, 'Không tìm thấy bài làm')
    return attempt
  }

  private async updateFlagged(attempt: { id: string; flaggedIds: unknown }, questionId: string, flagged: boolean) {
    const ids = new Set((attempt.flaggedIds as string[] | null) ?? [])
    if (flagged) ids.add(questionId)
    else ids.delete(questionId)
    const arr = [...ids]
    await prisma.quizAttempt.update({ where: { id: attempt.id }, data: { flaggedIds: arr } })
    return arr
  }

  private calcTimeRemaining(timeLimit: number | null, startedAt: Date): number | null {
    if (!timeLimit) return null
    const elapsed = Math.floor((Date.now() - startedAt.getTime()) / 1000)
    return Math.max(0, timeLimit * 60 - elapsed)
  }

  private async formatAttempt(
    attemptId: string,
    quiz: {
      id: string
      title: string
      slug: string
      timeLimit: number | null
      isMockTest: boolean
      quizQuestions: Array<{ question: { id: string; content: string; type: string; answers: Array<{ id: string; content: string; sortOrder: number }> } }>
    },
    userAnswers: Array<{ questionId: string; answerId: string | null; isFlagged: boolean }>,
    currentIndex: number,
    flaggedIds: string[] | null,
    startedAt: Date,
  ) {
    const answerMap = Object.fromEntries(userAnswers.map((ua) => [ua.questionId, ua]))
    const timeRemainingSeconds = this.calcTimeRemaining(quiz.timeLimit, startedAt)

    return {
      attemptId,
      quizId: quiz.id,
      quizTitle: quiz.title,
      quizSlug: quiz.slug,
      isMockTest: quiz.isMockTest,
      timeLimit: quiz.timeLimit,
      timeRemainingSeconds,
      currentIndex,
      flaggedIds: flaggedIds ?? [],
      questions: quiz.quizQuestions.map((qq) => ({
        id: qq.question.id,
        content: qq.question.content,
        type: qq.question.type,
        answers: qq.question.answers,
        selectedAnswerId: answerMap[qq.question.id]?.answerId ?? null,
        isFlagged: answerMap[qq.question.id]?.isFlagged ?? flaggedIds?.includes(qq.question.id) ?? false,
      })),
    }
  }
}

export const attemptService = new AttemptService()
