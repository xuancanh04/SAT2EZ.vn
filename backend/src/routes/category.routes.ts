import { Router } from 'express'
import { categoryController } from '../controllers/category.controller.js'
import { authenticate } from '../middlewares/auth.js'

export const categoryRouter = Router()

categoryRouter.use(authenticate)
categoryRouter.get('/', categoryController.getAll)
categoryRouter.get('/stats/:id', categoryController.getStats)
categoryRouter.get('/:slug', categoryController.getBySlug)
