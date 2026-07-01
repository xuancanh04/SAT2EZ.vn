import { AttemptStatus } from '@prisma/client'
import { prisma } from '../config/database.js'

export class DashboardService {
  async getStats(userId: string) {
    const [user, attempts, userAnswers, bookmarks, inProgress] = await Promise.all([
      prisma.user.findUnique({ where: { id: userId }, select: { targetSatScore: true, currentSatScore: true } }),
      prisma.quizAttempt.findMany({
        where: { userId, status: AttemptStatus.COMPLETED },
        include: { result: true },
        orderBy: { completedAt: 'desc' },
        take: 5,
      }),
      prisma.userAnswer.count({ where: { attempt: { userId } } }),
      prisma.bookmark.count({ where: { userId } }),
      prisma.quizAttempt.findFirst({
        where: { userId, status: AttemptStatus.IN_PROGRESS },
        include: { quiz: { select: { title: true, slug: true } } },
      }),
    ])

    const totalAttempts = attempts.length
    const avgAccuracy = totalAttempts > 0
      ? attempts.reduce((s, a) => s + (a.result?.accuracy ?? 0), 0) / totalAttempts
      : 0
    const latestScore = attempts[0]?.result?.scaledScore ?? user?.currentSatScore ?? null
    const predictedScore = attempts[0]?.result?.predictedScore ?? latestScore

    // Study streak (demo: count distinct days with completed attempts)
    const dates = new Set(attempts.map((a) => a.completedAt?.toDateString()).filter(Boolean))
    const studyStreak = Math.min(dates.size, 7)

    const recentActivity = attempts.map((a) => ({
      id: a.id,
      quizTitle: a.quizId,
      completedAt: a.completedAt?.toISOString(),
      scaledScore: a.result?.scaledScore,
      accuracy: a.result?.accuracy,
    }))

    const quizTitles = await prisma.quiz.findMany({
      where: { id: { in: attempts.map((a) => a.quizId) } },
      select: { id: true, title: true },
    })
    const titleMap = Object.fromEntries(quizTitles.map((q) => [q.id, q.title]))

    return {
      questionsPracticed: userAnswers,
      accuracy: Math.round(avgAccuracy * 10) / 10,
      studyStreak,
      predictedScore,
      targetScore: user?.targetSatScore,
      currentScore: latestScore,
      bookmarkCount: bookmarks,
      inProgressAttempt: inProgress
        ? { attemptId: inProgress.id, quizTitle: inProgress.quiz.title, quizSlug: inProgress.quiz.slug }
        : null,
      recentActivity: recentActivity.map((a) => ({
        ...a,
        quizTitle: titleMap[a.quizTitle] ?? 'Bài luyện tập',
      })),
    }
  }
}

export const dashboardService = new DashboardService()
