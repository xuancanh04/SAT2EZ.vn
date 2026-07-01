import type { Response, NextFunction } from 'express'
import { dashboardService } from '../services/dashboard.service.js'
import { analyticsService } from '../services/analytics.service.js'
import { bookmarkService } from '../services/bookmark.service.js'
import { notificationService } from '../services/notification.service.js'
import { leaderboardService } from '../services/leaderboard.service.js'
import type { AuthRequest } from '../middlewares/auth.js'

export class DashboardController {
  getStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) return
      res.json(await dashboardService.getStats(req.user.userId))
    } catch (e) { next(e) }
  }
}

export class AnalyticsController {
  getAnalytics = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) return
      res.json(await analyticsService.getAnalytics(req.user.userId))
    } catch (e) { next(e) }
  }
}

export class BookmarkController {
  getAll = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) return
      res.json(await bookmarkService.getAll(req.user.userId))
    } catch (e) { next(e) }
  }

  toggle = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) return
      res.json(await bookmarkService.toggle(req.user.userId, req.body.questionId, req.body.note))
    } catch (e) { next(e) }
  }
}

export class NotificationController {
  getAll = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) return
      res.json(await notificationService.getAll(req.user.userId))
    } catch (e) { next(e) }
  }

  markRead = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) return
      res.json(await notificationService.markRead(req.user.userId, String(req.params.id)))
    } catch (e) { next(e) }
  }

  markAllRead = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) return
      res.json(await notificationService.markAllRead(req.user.userId))
    } catch (e) { next(e) }
  }

  unreadCount = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) return
      res.json(await notificationService.getUnreadCount(req.user.userId))
    } catch (e) { next(e) }
  }
}

export class LeaderboardController {
  getTop = async (_req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      res.json(await leaderboardService.getTop())
    } catch (e) { next(e) }
  }
}

export const dashboardController = new DashboardController()
export const analyticsController = new AnalyticsController()
export const bookmarkController = new BookmarkController()
export const notificationController = new NotificationController()
export const leaderboardController = new LeaderboardController()
