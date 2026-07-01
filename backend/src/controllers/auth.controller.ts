import type { Response, NextFunction } from 'express'
import { authService } from '../services/auth.service.js'
import type { AuthRequest } from '../middlewares/auth.js'
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  refreshTokenSchema,
} from '../validators/auth.validator.js'

export class AuthController {
  register = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = registerSchema.parse(req.body)
      const result = await authService.register(data)
      res.status(201).json(result)
    } catch (error) {
      next(error)
    }
  }

  login = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = loginSchema.parse(req.body)
      const result = await authService.login(data.email, data.password)
      res.json(result)
    } catch (error) {
      next(error)
    }
  }

  logout = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (req.user) {
        await authService.logout(req.user.userId)
      }
      res.json({ message: 'Logged out successfully' })
    } catch (error) {
      next(error)
    }
  }

  refresh = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { refreshToken } = refreshTokenSchema.parse(req.body)
      const result = await authService.refresh(refreshToken)
      res.json(result)
    } catch (error) {
      next(error)
    }
  }

  forgotPassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { email } = forgotPasswordSchema.parse(req.body)
      const result = await authService.forgotPassword(email)
      res.json(result)
    } catch (error) {
      next(error)
    }
  }

  resetPassword = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = resetPasswordSchema.parse(req.body)
      const result = await authService.resetPassword(data.token, data.password)
      res.json(result)
    } catch (error) {
      next(error)
    }
  }

  getMe = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        res.status(401).json({ message: 'Unauthorized', statusCode: 401 })
        return
      }
      const user = await authService.getMe(req.user.userId)
      res.json(user)
    } catch (error) {
      next(error)
    }
  }
}

export const authController = new AuthController()
