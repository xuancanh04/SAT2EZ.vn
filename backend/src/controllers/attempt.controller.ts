import type { Response, NextFunction } from 'express'
import { attemptService } from '../services/attempt.service.js'
import type { AuthRequest } from '../middlewares/auth.js'

export class AttemptController {
  start = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) return
      const result = await attemptService.start(req.user.userId, req.body.quizSlug)
      res.json(result)
    } catch (e) { next(e) }
  }

  saveAnswer = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) return
      const result = await attemptService.saveAnswer(req.user.userId, String(req.params.id), req.body)
      res.json(result)
    } catch (e) { next(e) }
  }

  submit = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) return
      const result = await attemptService.submit(req.user.userId, String(req.params.id))
      res.json(result)
    } catch (e) { next(e) }
  }

  history = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) return
      const result = await attemptService.getHistory(req.user.userId, req.query as Record<string, unknown>)
      res.json(result)
    } catch (e) { next(e) }
  }

  review = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) return
      const result = await attemptService.getReview(req.user.userId, String(req.params.id))
      res.json(result)
    } catch (e) { next(e) }
  }

  result = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) return
      const result = await attemptService.getResult(req.user.userId, String(req.params.id))
      res.json(result)
    } catch (e) { next(e) }
  }
}

export const attemptController = new AttemptController()
