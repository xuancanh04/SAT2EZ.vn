import { Router } from 'express'
import { authController } from '../controllers/auth.controller.js'
import { authenticate } from '../middlewares/auth.js'

export const authRouter = Router()

authRouter.post('/register', authController.register)
authRouter.post('/login', authController.login)
authRouter.post('/logout', authenticate, authController.logout)
authRouter.post('/refresh', authController.refresh)
authRouter.post('/forgot-password', authController.forgotPassword)
authRouter.post('/reset-password', authController.resetPassword)
authRouter.get('/me', authenticate, authController.getMe)
