import type { Response, NextFunction } from 'express'
import { categoryService } from '../services/category.service.js'
import type { AuthRequest } from '../middlewares/auth.js'

export class CategoryController {
  getAll = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const result = await categoryService.findAll(req.query as Record<string, unknown>)
      res.json(result)
    } catch (error) {
      next(error)
    }
  }

  getBySlug = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const category = await categoryService.findBySlug(String(req.params.slug))
      res.json(category)
    } catch (error) {
      next(error)
    }
  }

  getStats = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) {
        res.status(401).json({ message: 'Unauthorized', statusCode: 401 })
        return
      }
      const stats = await categoryService.getStats(req.user.userId, String(req.params.id))
      res.json(stats)
    } catch (error) {
      next(error)
    }
  }
}

export const categoryController = new CategoryController()
