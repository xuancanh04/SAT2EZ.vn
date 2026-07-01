import type { Request, Response, NextFunction } from 'express'
import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { prisma } from '../config/database.js'
import { AppError } from './errorHandler.js'

export interface JwtPayload {
  userId: string
  role: string
}

export interface AuthRequest extends Request {
  user?: JwtPayload
}

export async function authenticate(
  req: AuthRequest,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const authHeader = req.headers.authorization
    if (!authHeader?.startsWith('Bearer ')) {
      throw new AppError(401, 'Authentication required')
    }

    const token = authHeader.split(' ')[1]
    const decoded = jwt.verify(token, env.JWT_ACCESS_SECRET) as JwtPayload

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, isActive: true, role: { select: { name: true } } },
    })

    if (!user || !user.isActive) {
      throw new AppError(401, 'Invalid or inactive user')
    }

    req.user = { userId: user.id, role: user.role.name }
    next()
  } catch (error) {
    if (error instanceof AppError) {
      next(error)
      return
    }
    next(new AppError(401, 'Invalid or expired token'))
  }
}

export function authorize(...roles: string[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      next(new AppError(401, 'Authentication required'))
      return
    }
    if (roles.length > 0 && !roles.includes(req.user.role)) {
      next(new AppError(403, 'Insufficient permissions'))
      return
    }
    next()
  }
}
