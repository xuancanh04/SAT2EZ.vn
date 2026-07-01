import { Router } from 'express'
import { quizController } from '../controllers/quiz.controller.js'
import { authenticate } from '../middlewares/auth.js'

export const quizRouter = Router()

quizRouter.use(authenticate)
quizRouter.get('/', quizController.getAll)
quizRouter.get('/:slug', quizController.getBySlug)
