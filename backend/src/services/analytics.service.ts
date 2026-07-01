import { AttemptStatus } from '@prisma/client'
import { prisma } from '../config/database.js'

export class AnalyticsService {
  async getAnalytics(userId: string) {
    const attempts = await prisma.quizAttempt.findMany({
      where: { userId, status: AttemptStatus.COMPLETED },
      include: { result: true, quiz: { include: { category: true } } },
      orderBy: { completedAt: 'asc' },
    })

    const weeklyProgress = this.buildWeeklyData(attempts)
    const monthlyProgress = this.buildMonthlyData(attempts)

    const totalTime = attempts.reduce((s, a) => s + (a.timeSpent ?? 0), 0)
    const avgScore = attempts.length > 0
      ? attempts.reduce((s, a) => s + (a.result?.scaledScore ?? 0), 0) / attempts.length
      : 0
    const avgAccuracy = attempts.length > 0
      ? attempts.reduce((s, a) => s + (a.result?.accuracy ?? 0), 0) / attempts.length
      : 0

    const categoryStats: Record<string, { correct: number; total: number }> = {}
    for (const a of attempts) {
      const cat = a.quiz.category.name
      if (!categoryStats[cat]) categoryStats[cat] = { correct: 0, total: 0 }
      categoryStats[cat].correct += a.result?.correctCount ?? 0
      categoryStats[cat].total += a.result?.totalQuestions ?? 0
    }

    const weakTopics: string[] = []
    const strongTopics: string[] = []
    for (const [cat, stat] of Object.entries(categoryStats)) {
      const acc = stat.total > 0 ? stat.correct / stat.total : 0
      if (acc < 0.6) weakTopics.push(cat)
      else if (acc >= 0.8) strongTopics.push(cat)
    }

    const satReadiness = Math.min(100, Math.round(avgAccuracy))

    return {
      weeklyProgress,
      monthlyProgress,
      avgScore: Math.round(avgScore),
      studyTimeMinutes: Math.round(totalTime / 60),
      accuracy: Math.round(avgAccuracy * 10) / 10,
      studyStreak: Math.min(attempts.length, 7),
      weakTopics: weakTopics.length ? weakTopics : ['Phần trăm', 'Hình học'],
      strongTopics: strongTopics.length ? strongTopics : ['Đại số', 'Thống kê'],
      satReadiness,
      categoryBreakdown: Object.entries(categoryStats).map(([name, stat]) => ({
        name,
        accuracy: stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0,
        questions: stat.total,
      })),
    }
  }

  private buildWeeklyData(attempts: Array<{ completedAt: Date | null; result: { scaledScore: number | null } | null }>) {
    const days = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN']
    const now = new Date()
    return days.map((day, i) => {
      const d = new Date(now)
      d.setDate(d.getDate() - (6 - i))
      const dayAttempts = attempts.filter((a) => {
        if (!a.completedAt) return false
        return a.completedAt.toDateString() === d.toDateString()
      })
      const score = dayAttempts.length > 0
        ? dayAttempts.reduce((s, a) => s + (a.result?.scaledScore ?? 0), 0) / dayAttempts.length
        : 0
      return { day, score: Math.round(score), attempts: dayAttempts.length }
    })
  }

  private buildMonthlyData(attempts: Array<{ completedAt: Date | null; result: { accuracy: number } | null }>) {
    const weeks = ['Tuần 1', 'Tuần 2', 'Tuần 3', 'Tuần 4']
    return weeks.map((week, i) => {
      const weekAttempts = attempts.filter((_, idx) => Math.floor(idx / 2) === i)
      const accuracy = weekAttempts.length > 0
        ? weekAttempts.reduce((s, a) => s + (a.result?.accuracy ?? 0), 0) / weekAttempts.length
        : 0
      return { week, accuracy: Math.round(accuracy * 10) / 10 }
    })
  }
}

export const analyticsService = new AnalyticsService()
