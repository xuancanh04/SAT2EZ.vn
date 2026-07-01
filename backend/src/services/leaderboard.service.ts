import { prisma } from '../config/database.js'

export class LeaderboardService {
  async getTop(limit = 10) {
    const results = await prisma.result.findMany({
      orderBy: { scaledScore: 'desc' },
      take: limit * 2,
      include: {
        attempt: {
          include: {
            user: { select: { id: true, firstName: true, lastName: true, avatarUrl: true } },
            quiz: { select: { isMockTest: true } },
          },
        },
      },
    })

    const seen = new Set<string>()
    const leaderboard: Array<{
      rank: number
      userId: string
      name: string
      avatarUrl: string | null
      score: number
      accuracy: number
    }> = []

    for (const r of results) {
      const userId = r.attempt.user.id
      if (seen.has(userId)) continue
      seen.add(userId)
      leaderboard.push({
        rank: leaderboard.length + 1,
        userId,
        name: `${r.attempt.user.firstName} ${r.attempt.user.lastName}`,
        avatarUrl: r.attempt.user.avatarUrl,
        score: r.scaledScore ?? 0,
        accuracy: Math.round(r.accuracy * 10) / 10,
      })
      if (leaderboard.length >= limit) break
    }

    return leaderboard
  }
}

export const leaderboardService = new LeaderboardService()
