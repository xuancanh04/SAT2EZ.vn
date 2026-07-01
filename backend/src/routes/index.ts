import { Router } from 'express'
import { authRouter } from './auth.routes.js'
import { categoryRouter } from './category.routes.js'
import { quizRouter } from './quiz.routes.js'
import { attemptRouter, dashboardRouter, analyticsRouter, bookmarkRouter, notificationRouter, leaderboardRouter } from './demo.routes.js'
import { adminRouter } from './admin.routes.js'

export const apiRouter = Router()

apiRouter.use('/auth', authRouter)
apiRouter.use('/admin', adminRouter)
apiRouter.use('/categories', categoryRouter)
apiRouter.use('/quizzes', quizRouter)
apiRouter.use('/attempts', attemptRouter)
apiRouter.use('/dashboard', dashboardRouter)
apiRouter.use('/analytics', analyticsRouter)
apiRouter.use('/bookmarks', bookmarkRouter)
apiRouter.use('/notifications', notificationRouter)
apiRouter.use('/leaderboard', leaderboardRouter)
