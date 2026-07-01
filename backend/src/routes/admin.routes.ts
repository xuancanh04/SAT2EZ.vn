import { Router } from 'express'
import { adminController } from '../controllers/admin.controller.js'
import { authenticate, authorize } from '../middlewares/auth.js'

export const adminRouter = Router()

adminRouter.use(authenticate, authorize('ADMIN'))

adminRouter.get('/stats', adminController.getStats)

adminRouter.get('/users', adminController.listUsers)
adminRouter.patch('/users/:id', adminController.updateUser)

adminRouter.get('/categories', adminController.listCategories)
adminRouter.get('/categories/all', adminController.listAllCategories)
adminRouter.post('/categories', adminController.createCategory)
adminRouter.patch('/categories/:id', adminController.updateCategory)

adminRouter.get('/questions', adminController.listQuestions)
adminRouter.get('/questions/:id', adminController.getQuestion)
adminRouter.post('/questions', adminController.createQuestion)
adminRouter.patch('/questions/:id', adminController.updateQuestion)
adminRouter.delete('/questions/:id', adminController.deleteQuestion)

adminRouter.get('/quizzes', adminController.listQuizzes)
adminRouter.get('/quizzes/:id', adminController.getQuiz)
adminRouter.post('/quizzes', adminController.createQuiz)
adminRouter.patch('/quizzes/:id', adminController.updateQuiz)
adminRouter.patch('/quizzes/:id/status', adminController.updateQuizStatus)
adminRouter.put('/quizzes/:id/questions', adminController.setQuizQuestions)

adminRouter.get('/attempts', adminController.listAttempts)

adminRouter.get('/settings', adminController.listSettings)
adminRouter.patch('/settings/:key', adminController.updateSetting)
