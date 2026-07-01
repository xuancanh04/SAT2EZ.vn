import { prisma } from '../config/database.js'
import { AppError } from '../middlewares/errorHandler.js'

export class BookmarkService {
  async getAll(userId: string) {
    const bookmarks = await prisma.bookmark.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        question: {
          include: { category: { select: { name: true } }, answers: { where: { isCorrect: true }, take: 1 } },
        },
      },
    })

    return bookmarks.map((b) => ({
      id: b.id,
      questionId: b.questionId,
      note: b.note,
      createdAt: b.createdAt.toISOString(),
      content: b.question.content,
      knowledgeArea: b.question.knowledgeArea,
      difficulty: b.question.difficulty,
      categoryName: b.question.category.name,
      correctAnswer: b.question.answers[0]?.content ?? null,
    }))
  }

  async toggle(userId: string, questionId: string, note?: string) {
    const existing = await prisma.bookmark.findUnique({
      where: { userId_questionId: { userId, questionId } },
    })

    if (existing) {
      await prisma.bookmark.delete({ where: { id: existing.id } })
      return { bookmarked: false }
    }

    const question = await prisma.question.findUnique({ where: { id: questionId } })
    if (!question) throw new AppError(404, 'Không tìm thấy câu hỏi')

    await prisma.bookmark.create({ data: { userId, questionId, note } })
    return { bookmarked: true }
  }
}

export const bookmarkService = new BookmarkService()
