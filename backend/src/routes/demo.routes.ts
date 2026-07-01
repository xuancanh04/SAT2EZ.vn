import { Router } from 'express'
import { attemptController } from '../controllers/attempt.controller.js'
import { dashboardController, analyticsController, bookmarkController, notificationController, leaderboardController } from '../controllers/demo.controller.js'
import { authenticate } from '../middlewares/auth.js'

export const attemptRouter = Router()
attemptRouter.use(authenticate)
attemptRouter.post('/start', attemptController.start)
attemptRouter.get('/history', attemptController.history)
attemptRouter.get('/:id/result', attemptController.result)
attemptRouter.get('/:id/review', attemptController.review)
attemptRouter.patch('/:id/answer', attemptController.saveAnswer)
attemptRouter.post('/:id/submit', attemptController.submit)

export const dashboardRouter = Router()
dashboardRouter.use(authenticate)
dashboardRouter.get('/stats', dashboardController.getStats)

export const analyticsRouter = Router()
analyticsRouter.use(authenticate)
analyticsRouter.get('/', analyticsController.getAnalytics)

export const bookmarkRouter = Router()
bookmarkRouter.use(authenticate)
bookmarkRouter.get('/', bookmarkController.getAll)
bookmarkRouter.post('/toggle', bookmarkController.toggle)

export const notificationRouter = Router()
notificationRouter.use(authenticate)
notificationRouter.get('/', notificationController.getAll)
notificationRouter.get('/unread-count', notificationController.unreadCount)
notificationRouter.patch('/read-all', notificationController.markAllRead)
notificationRouter.patch('/:id/read', notificationController.markRead)

export const leaderboardRouter = Router()
leaderboardRouter.use(authenticate)
leaderboardRouter.get('/', leaderboardController.getTop)
