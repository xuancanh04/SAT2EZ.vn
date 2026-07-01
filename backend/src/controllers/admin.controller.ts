import type { Response, NextFunction } from 'express'
import { adminService } from '../services/admin.service.js'
import type { AuthRequest } from '../middlewares/auth.js'
import {
  createCategorySchema,
  updateCategorySchema,
  createQuestionSchema,
  updateQuestionSchema,
  createQuizSchema,
  updateQuizSchema,
  updateQuizStatusSchema,
  setQuizQuestionsSchema,
  updateUserSchema,
  updateSettingSchema,
} from '../validators/admin.validator.js'

export class AdminController {
  getStats = async (_req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      res.json(await adminService.getStats())
    } catch (e) {
      next(e)
    }
  }

  listUsers = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      res.json(await adminService.listUsers(req.query as Record<string, unknown>))
    } catch (e) {
      next(e)
    }
  }

  updateUser = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      if (!req.user) return
      const data = updateUserSchema.parse(req.body)
      res.json(await adminService.updateUser(String(req.params.id), req.user.userId, data))
    } catch (e) {
      next(e)
    }
  }

  listCategories = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      res.json(await adminService.listCategories(req.query as Record<string, unknown>))
    } catch (e) {
      next(e)
    }
  }

  listAllCategories = async (_req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      res.json(await adminService.listAllCategories())
    } catch (e) {
      next(e)
    }
  }

  createCategory = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = createCategorySchema.parse(req.body)
      res.status(201).json(await adminService.createCategory(data))
    } catch (e) {
      next(e)
    }
  }

  updateCategory = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = updateCategorySchema.parse(req.body)
      res.json(await adminService.updateCategory(String(req.params.id), data))
    } catch (e) {
      next(e)
    }
  }

  listQuestions = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      res.json(await adminService.listQuestions(req.query as Record<string, unknown>))
    } catch (e) {
      next(e)
    }
  }

  getQuestion = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      res.json(await adminService.getQuestion(String(req.params.id)))
    } catch (e) {
      next(e)
    }
  }

  createQuestion = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = createQuestionSchema.parse(req.body)
      res.status(201).json(await adminService.createQuestion(data))
    } catch (e) {
      next(e)
    }
  }

  updateQuestion = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = updateQuestionSchema.parse(req.body)
      res.json(await adminService.updateQuestion(String(req.params.id), data))
    } catch (e) {
      next(e)
    }
  }

  deleteQuestion = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      res.json(await adminService.deleteQuestion(String(req.params.id)))
    } catch (e) {
      next(e)
    }
  }

  listQuizzes = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      res.json(await adminService.listQuizzes(req.query as Record<string, unknown>))
    } catch (e) {
      next(e)
    }
  }

  getQuiz = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      res.json(await adminService.getQuiz(String(req.params.id)))
    } catch (e) {
      next(e)
    }
  }

  createQuiz = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = createQuizSchema.parse(req.body)
      res.status(201).json(await adminService.createQuiz(data))
    } catch (e) {
      next(e)
    }
  }

  updateQuiz = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const data = updateQuizSchema.parse(req.body)
      res.json(await adminService.updateQuiz(String(req.params.id), data))
    } catch (e) {
      next(e)
    }
  }

  updateQuizStatus = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { status } = updateQuizStatusSchema.parse(req.body)
      res.json(await adminService.updateQuizStatus(String(req.params.id), status))
    } catch (e) {
      next(e)
    }
  }

  setQuizQuestions = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { questionIds } = setQuizQuestionsSchema.parse(req.body)
      res.json(await adminService.setQuizQuestions(String(req.params.id), questionIds))
    } catch (e) {
      next(e)
    }
  }

  listAttempts = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      res.json(await adminService.listAttempts(req.query as Record<string, unknown>))
    } catch (e) {
      next(e)
    }
  }

  listSettings = async (_req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      res.json(await adminService.listSettings())
    } catch (e) {
      next(e)
    }
  }

  updateSetting = async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
      const { value } = updateSettingSchema.parse(req.body)
      res.json(await adminService.updateSetting(String(req.params.key), value))
    } catch (e) {
      next(e)
    }
  }
}

export const adminController = new AdminController()
