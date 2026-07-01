import type { PaginationParams } from '@/types'
import { requireUserId } from '../auth'
import { getCategoryById, getQuestionAnswers } from '../seedData'
import { getMockDb, mutateMockDb } from '../store'
import {
  calcScaledScore,
  delay,
  genId,
  MockApiError,
  nowIso,
  paginate,
} from '../utils'

function calcTimeRemaining(timeLimit: number | null, startedAt: string): number | null {
  if (!timeLimit) return null
  const elapsed = Math.floor((Date.now() - new Date(startedAt).getTime()) / 1000)
  return Math.max(0, timeLimit * 60 - elapsed)
}

function formatAttempt(attemptId: string, quizId: string) {
  const db = getMockDb()
  const attempt = db.attempts.find((a) => a.id === attemptId)!
  const quiz = db.quizzes.find((q) => q.id === quizId)!
  const answerMap = Object.fromEntries(attempt.userAnswers.map((ua) => [ua.questionId, ua]))

  return {
    attemptId: attempt.id,
    quizId: quiz.id,
    quizTitle: quiz.title,
    quizSlug: quiz.slug,
    isMockTest: quiz.isMockTest,
    timeLimit: quiz.timeLimit,
    timeRemainingSeconds: calcTimeRemaining(quiz.timeLimit, attempt.startedAt),
    currentIndex: attempt.currentIndex,
    flaggedIds: attempt.flaggedIds,
    questions: quiz.questionIds.map((qId) => {
      const question = db.questions.find((q) => q.id === qId)!
      const ua = answerMap[qId]
      return {
        id: question.id,
        content: question.content,
        type: question.type,
        answers: getQuestionAnswers(db, qId).map((a) => ({
          id: a.id,
          content: a.content,
          sortOrder: a.sortOrder,
        })),
        selectedAnswerId: ua?.answerId ?? null,
        isFlagged: ua?.isFlagged ?? attempt.flaggedIds.includes(qId),
      }
    }),
  }
}

export const mockDashboardService = {
  getStats: async () => {
    await delay()
    const userId = requireUserId()
    const db = getMockDb()
    const user = db.users.find((u) => u.id === userId)!
    const attempts = db.attempts
      .filter((a) => a.userId === userId && a.status === 'COMPLETED')
      .sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''))

    const totalAttempts = attempts.length
    const avgAccuracy =
      totalAttempts > 0
        ? attempts.reduce((s, a) => {
            const r = db.results.find((res) => res.attemptId === a.id)
            return s + (r?.accuracy ?? 0)
          }, 0) / totalAttempts
        : 0

    const latestResult = attempts[0]
      ? db.results.find((r) => r.attemptId === attempts[0].id)
      : null
    const latestScore = latestResult?.scaledScore ?? user.currentSatScore ?? null
    const predictedScore = latestResult?.predictedScore ?? latestScore

    const dates = new Set(attempts.map((a) => a.completedAt?.slice(0, 10)).filter(Boolean))
    const studyStreak = Math.min(dates.size, 7)

    const userAnswersCount = db.attempts
      .filter((a) => a.userId === userId)
      .reduce((s, a) => s + a.userAnswers.length, 0)

    const bookmarks = db.bookmarks.filter((b) => b.userId === userId).length
    const inProgress = db.attempts.find(
      (a) => a.userId === userId && a.status === 'IN_PROGRESS',
    )

    const recentActivity = attempts.slice(0, 5).map((a) => {
      const quiz = db.quizzes.find((q) => q.id === a.quizId)!
      const result = db.results.find((r) => r.attemptId === a.id)
      return {
        id: a.id,
        quizTitle: quiz.title,
        completedAt: a.completedAt,
        scaledScore: result?.scaledScore,
        accuracy: result?.accuracy,
      }
    })

    return {
      questionsPracticed: userAnswersCount,
      accuracy: Math.round(avgAccuracy * 10) / 10,
      studyStreak,
      predictedScore,
      targetScore: user.targetSatScore,
      currentScore: latestScore,
      bookmarkCount: bookmarks,
      inProgressAttempt: inProgress
        ? {
            attemptId: inProgress.id,
            quizTitle: db.quizzes.find((q) => q.id === inProgress.quizId)!.title,
            quizSlug: db.quizzes.find((q) => q.id === inProgress.quizId)!.slug,
          }
        : null,
      recentActivity,
    }
  },
}

export const mockAttemptService = {
  start: async (quizSlug: string) => {
    await delay()
    const userId = requireUserId()
    const db = getMockDb()
    const quiz = db.quizzes.find((q) => q.slug === quizSlug && q.status === 'PUBLISHED')
    if (!quiz) throw new MockApiError(404, 'Không tìm thấy bài luyện tập')

    const existing = db.attempts.find(
      (a) => a.userId === userId && a.quizId === quiz.id && a.status === 'IN_PROGRESS',
    )
    if (existing) {
      return formatAttempt(existing.id, quiz.id)
    }

    const attemptId = genId('attempt')
    mutateMockDb((d) => {
      d.attempts.push({
        id: attemptId,
        userId,
        quizId: quiz.id,
        status: 'IN_PROGRESS',
        startedAt: nowIso(),
        completedAt: null,
        timeSpent: null,
        currentIndex: 0,
        flaggedIds: [],
        userAnswers: [],
      })
    })
    return formatAttempt(attemptId, quiz.id)
  },

  saveAnswer: async (
    attemptId: string,
    payload: {
      questionId: string
      answerId?: string
      isFlagged?: boolean
      currentIndex?: number
    },
  ) => {
    await delay(60)
    const userId = requireUserId()
    mutateMockDb((d) => {
      const attempt = d.attempts.find((a) => a.id === attemptId && a.userId === userId)
      if (!attempt) throw new MockApiError(404, 'Không tìm thấy bài làm')
      const question = d.questions.find((q) => q.id === payload.questionId)
      if (!question) throw new MockApiError(404, 'Không tìm thấy câu hỏi')

      const correctAnswer = d.answers.find(
        (a) => a.questionId === payload.questionId && a.isCorrect,
      )
      const isCorrect = payload.answerId ? payload.answerId === correctAnswer?.id : null

      const idx = attempt.userAnswers.findIndex((ua) => ua.questionId === payload.questionId)
      const entry = {
        questionId: payload.questionId,
        answerId: payload.answerId ?? null,
        numericAnswer: null,
        isCorrect,
        isFlagged: payload.isFlagged ?? false,
        timeSpent: 30,
      }
      if (idx >= 0) attempt.userAnswers[idx] = { ...attempt.userAnswers[idx], ...entry }
      else attempt.userAnswers.push(entry)

      if (payload.isFlagged !== undefined) {
        const flags = new Set(attempt.flaggedIds)
        if (payload.isFlagged) flags.add(payload.questionId)
        else flags.delete(payload.questionId)
        attempt.flaggedIds = [...flags]
      }
      if (payload.currentIndex !== undefined) {
        attempt.currentIndex = payload.currentIndex
      }
    })
    return { saved: true }
  },

  submit: async (attemptId: string) => {
    await delay()
    const userId = requireUserId()
    let resultData: Record<string, unknown> = {}

    mutateMockDb((d) => {
      const attempt = d.attempts.find((a) => a.id === attemptId && a.userId === userId)
      if (!attempt) throw new MockApiError(404, 'Không tìm thấy bài làm')
      if (attempt.status === 'COMPLETED') {
        throw new MockApiError(400, 'Bài làm đã được nộp')
      }

      const quiz = d.quizzes.find((q) => q.id === attempt.quizId)!
      const totalQuestions = quiz.questionIds.length
      let correctCount = 0
      let wrongCount = 0
      let skippedCount = 0

      for (const qId of quiz.questionIds) {
        const ua = attempt.userAnswers.find((a) => a.questionId === qId)
        if (!ua?.answerId) skippedCount++
        else if (ua.isCorrect) correctCount++
        else wrongCount++
      }

      const timeSpent = Math.round(
        (Date.now() - new Date(attempt.startedAt).getTime()) / 1000,
      )
      const accuracy = totalQuestions > 0 ? (correctCount / totalQuestions) * 100 : 0
      const scaledScore = calcScaledScore(correctCount, totalQuestions)

      attempt.status = 'COMPLETED'
      attempt.completedAt = nowIso()
      attempt.timeSpent = timeSpent

      const result = {
        id: genId('result'),
        attemptId: attempt.id,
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
      }
      d.results.push(result)
      resultData = { resultId: result.id, ...result, attemptId: attempt.id }
    })

    return resultData
  },

  getHistory: async (params?: PaginationParams) => {
    await delay()
    const userId = requireUserId()
    const db = getMockDb()
    const items = db.attempts
      .filter((a) => a.userId === userId && a.status === 'COMPLETED')
      .sort((a, b) => (b.completedAt ?? '').localeCompare(a.completedAt ?? ''))
      .map((a) => {
        const quiz = db.quizzes.find((q) => q.id === a.quizId)!
        const result = db.results.find((r) => r.attemptId === a.id)
        return {
          id: a.id,
          quizTitle: quiz.title,
          quizSlug: quiz.slug,
          isMockTest: quiz.isMockTest,
          completedAt: a.completedAt!,
          timeSpent: a.timeSpent!,
          scaledScore: result?.scaledScore ?? 0,
          accuracy: result?.accuracy ?? 0,
          correctCount: result?.correctCount ?? 0,
          totalQuestions: result?.totalQuestions ?? 0,
        }
      })
    return paginate(items, params)
  },

  getResult: async (attemptId: string) => {
    await delay()
    const userId = requireUserId()
    const db = getMockDb()
    const attempt = db.attempts.find((a) => a.id === attemptId && a.userId === userId)
    const result = db.results.find((r) => r.attemptId === attemptId)
    if (!attempt || !result) throw new MockApiError(404, 'Không tìm thấy kết quả')
    const quiz = db.quizzes.find((q) => q.id === attempt.quizId)!
    return {
      ...result,
      attemptId: attempt.id,
      quizTitle: quiz.title,
      quizSlug: quiz.slug,
      isMockTest: quiz.isMockTest,
      completedAt: attempt.completedAt,
      weakTopics: result.weakTopics,
      strongTopics: result.strongTopics,
      categoryBreakdown: result.categoryBreakdown,
    }
  },

  getReview: async (attemptId: string) => {
    await delay()
    const userId = requireUserId()
    const db = getMockDb()
    const attempt = db.attempts.find(
      (a) => a.id === attemptId && a.userId === userId && a.status === 'COMPLETED',
    )
    if (!attempt) throw new MockApiError(404, 'Không tìm thấy bài làm')
    const quiz = db.quizzes.find((q) => q.id === attempt.quizId)!
    const result = db.results.find((r) => r.attemptId === attemptId)

    const questions = quiz.questionIds.map((qId) => {
      const question = db.questions.find((q) => q.id === qId)!
      const ua = attempt.userAnswers.find((a) => a.questionId === qId)
      const qAnswers = getQuestionAnswers(db, qId)
      const correct = qAnswers.find((a) => a.isCorrect)
      const selected = qAnswers.find((a) => a.id === ua?.answerId)
      return {
        id: question.id,
        content: question.content,
        knowledgeArea: question.knowledgeArea,
        difficulty: question.difficulty,
        explanation: question.explanation,
        stepByStep: question.stepByStep,
        formula: question.formula,
        studentAnswer: selected?.content ?? ua?.numericAnswer ?? null,
        correctAnswer: correct?.content ?? null,
        isCorrect: ua?.isCorrect ?? false,
        isFlagged: ua?.isFlagged ?? false,
        answers: qAnswers.map((a) => ({
          id: a.id,
          content: a.content,
          isCorrect: a.isCorrect,
        })),
      }
    })

    return {
      attemptId: attempt.id,
      quizTitle: quiz.title,
      result,
      questions,
    }
  },
}

export const mockBookmarkService = {
  getAll: async () => {
    await delay()
    const userId = requireUserId()
    const db = getMockDb()
    return db.bookmarks
      .filter((b) => b.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .map((b) => {
        const question = db.questions.find((q) => q.id === b.questionId)!
        const cat = getCategoryById(db, question.categoryId)!
        const correct = getQuestionAnswers(db, b.questionId).find((a) => a.isCorrect)
        return {
          id: b.id,
          questionId: b.questionId,
          note: b.note,
          createdAt: b.createdAt,
          content: question.content,
          knowledgeArea: question.knowledgeArea,
          difficulty: question.difficulty,
          categoryName: cat.name,
          correctAnswer: correct?.content ?? null,
        }
      })
  },

  toggle: async (questionId: string) => {
    await delay()
    const userId = requireUserId()
    let bookmarked = false
    mutateMockDb((d) => {
      const existing = d.bookmarks.find(
        (b) => b.userId === userId && b.questionId === questionId,
      )
      if (existing) {
        d.bookmarks = d.bookmarks.filter((b) => b.id !== existing.id)
        bookmarked = false
      } else {
        const question = d.questions.find((q) => q.id === questionId)
        if (!question) throw new MockApiError(404, 'Không tìm thấy câu hỏi')
        d.bookmarks.push({
          id: genId('bookmark'),
          userId,
          questionId,
          note: null,
          createdAt: nowIso(),
        })
        bookmarked = true
      }
    })
    return { bookmarked }
  },
}

export const mockNotificationService = {
  getAll: async () => {
    await delay()
    const userId = requireUserId()
    const db = getMockDb()
    return db.notifications
      .filter((n) => n.userId === userId)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
      .slice(0, 50)
      .map((n) => ({
        id: n.id,
        title: n.title,
        message: n.message,
        type: n.type,
        isRead: n.isRead,
        link: n.link,
        createdAt: n.createdAt,
      }))
  },

  markRead: async (id: string) => {
    await delay(50)
    const userId = requireUserId()
    mutateMockDb((d) => {
      const n = d.notifications.find((x) => x.id === id && x.userId === userId)
      if (!n) throw new MockApiError(404, 'Không tìm thấy thông báo')
      n.isRead = true
    })
    return { success: true }
  },

  markAllRead: async () => {
    await delay(50)
    const userId = requireUserId()
    mutateMockDb((d) => {
      d.notifications
        .filter((n) => n.userId === userId)
        .forEach((n) => {
          n.isRead = true
        })
    })
    return { success: true }
  },

  getUnreadCount: async () => {
    await delay(50)
    const userId = requireUserId()
    const db = getMockDb()
    const count = db.notifications.filter((n) => n.userId === userId && !n.isRead).length
    return { count }
  },
}

export const mockAnalyticsService = {
  getAnalytics: async () => {
    await delay()
    const userId = requireUserId()
    const db = getMockDb()
    const attempts = db.attempts
      .filter((a) => a.userId === userId && a.status === 'COMPLETED')
      .sort((a, b) => (a.completedAt ?? '').localeCompare(b.completedAt ?? ''))

    const days = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
    const now = new Date()
    const weeklyProgress = days.map((day, i) => {
      const d = new Date(now)
      d.setDate(d.getDate() - (6 - i))
      const dayStr = d.toDateString()
      const dayAttempts = attempts.filter((a) => a.completedAt && new Date(a.completedAt).toDateString() === dayStr)
      const score =
        dayAttempts.length > 0
          ? dayAttempts.reduce((s, a) => {
              const r = db.results.find((res) => res.attemptId === a.id)
              return s + (r?.scaledScore ?? 0)
            }, 0) / dayAttempts.length
          : 0
      return { day, score: Math.round(score), attempts: dayAttempts.length }
    })

    const weeks = ['Tuần 1', 'Tuần 2', 'Tuần 3', 'Tuần 4']
    const monthlyProgress = weeks.map((week, i) => {
      const weekAttempts = attempts.filter((_, idx) => Math.floor(idx / 2) === i)
      const accuracy =
        weekAttempts.length > 0
          ? weekAttempts.reduce((s, a) => {
              const r = db.results.find((res) => res.attemptId === a.id)
              return s + (r?.accuracy ?? 0)
            }, 0) / weekAttempts.length
          : 0
      return { week, accuracy: Math.round(accuracy * 10) / 10 }
    })

    const totalTime = attempts.reduce((s, a) => s + (a.timeSpent ?? 0), 0)
    const avgScore =
      attempts.length > 0
        ? attempts.reduce((s, a) => {
            const r = db.results.find((res) => res.attemptId === a.id)
            return s + (r?.scaledScore ?? 0)
          }, 0) / attempts.length
        : 0
    const avgAccuracy =
      attempts.length > 0
        ? attempts.reduce((s, a) => {
            const r = db.results.find((res) => res.attemptId === a.id)
            return s + (r?.accuracy ?? 0)
          }, 0) / attempts.length
        : 0

    const categoryStats: Record<string, { correct: number; total: number }> = {}
    for (const a of attempts) {
      const quiz = db.quizzes.find((q) => q.id === a.quizId)!
      const cat = getCategoryById(db, quiz.categoryId)!
      if (!categoryStats[cat.name]) categoryStats[cat.name] = { correct: 0, total: 0 }
      const r = db.results.find((res) => res.attemptId === a.id)
      categoryStats[cat.name].correct += r?.correctCount ?? 0
      categoryStats[cat.name].total += r?.totalQuestions ?? 0
    }

    const weakTopics: string[] = []
    const strongTopics: string[] = []
    for (const [cat, stat] of Object.entries(categoryStats)) {
      const acc = stat.total > 0 ? stat.correct / stat.total : 0
      if (acc < 0.6) weakTopics.push(cat)
      else if (acc >= 0.8) strongTopics.push(cat)
    }

    return {
      weeklyProgress,
      monthlyProgress,
      avgScore: Math.round(avgScore),
      studyTimeMinutes: Math.round(totalTime / 60),
      accuracy: Math.round(avgAccuracy * 10) / 10,
      studyStreak: Math.min(attempts.length, 7),
      weakTopics: weakTopics.length ? weakTopics : ['Phần trăm', 'Hình học'],
      strongTopics: strongTopics.length ? strongTopics : ['Đại số', 'Thống kê'],
      satReadiness: Math.min(100, Math.round(avgAccuracy)),
      categoryBreakdown: Object.entries(categoryStats).map(([name, stat]) => ({
        name,
        accuracy: stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0,
        questions: stat.total,
      })),
    }
  },
}

export const mockLeaderboardService = {
  getTop: async () => {
    await delay()
    const db = getMockDb()
    const sorted = [...db.results].sort((a, b) => b.scaledScore - a.scaledScore)
    const seen = new Set<string>()
    const leaderboard: Array<{
      rank: number
      userId: string
      name: string
      avatarUrl: string | null
      score: number
      accuracy: number
    }> = []

    for (const r of sorted) {
      const attempt = db.attempts.find((a) => a.id === r.attemptId)!
      const user = db.users.find((u) => u.id === attempt.userId)!
      if (seen.has(user.id)) continue
      seen.add(user.id)
      leaderboard.push({
        rank: leaderboard.length + 1,
        userId: user.id,
        name: `${user.firstName} ${user.lastName}`,
        avatarUrl: user.avatarUrl,
        score: r.scaledScore,
        accuracy: Math.round(r.accuracy * 10) / 10,
      })
      if (leaderboard.length >= 10) break
    }
    return leaderboard
  },
}
