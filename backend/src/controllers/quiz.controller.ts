import type { Response, NextFunction } from 'express'
import { quizService } from '../services/quiz.service.js'
import type { AuthRequest } from '../middlewares/auth.js'

export class QuizController {
  getAll = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const result = await quizService.findAll(req.query as Record<string, unknown>)
      res.json(result)
    } catch (error) {
      next(error)
    }
  }

  getBySlug = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const quiz = await quizService.findBySlug(String(req.params.slug))
      res.json(quiz)
    } catch (error) {
      next(error)
    }
  }
}

export const quizController = new QuizController()
