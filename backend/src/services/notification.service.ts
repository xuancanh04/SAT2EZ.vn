import { prisma } from '../config/database.js'
import { AppError } from '../middlewares/errorHandler.js'

export class NotificationService {
  async getAll(userId: string) {
    const notifications = await prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    })

    return notifications.map((n) => ({
      id: n.id,
      title: n.title,
      message: n.message,
      type: n.type,
      isRead: n.isRead,
      link: n.link,
      createdAt: n.createdAt.toISOString(),
    }))
  }

  async markRead(userId: string, id: string) {
    const n = await prisma.notification.findFirst({ where: { id, userId } })
    if (!n) throw new AppError(404, 'Không tìm thấy thông báo')
    await prisma.notification.update({ where: { id }, data: { isRead: true } })
    return { success: true }
  }

  async markAllRead(userId: string) {
    await prisma.notification.updateMany({ where: { userId }, data: { isRead: true } })
    return { success: true }
  }

  async getUnreadCount(userId: string) {
    const count = await prisma.notification.count({ where: { userId, isRead: false } })
    return { count }
  }
}

export const notificationService = new NotificationService()
