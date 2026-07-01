import { z } from 'zod'

const difficulty = z.enum(['EASY', 'MEDIUM', 'HARD', 'EXPERT'])
const quizStatus = z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED'])
const questionStatus = z.enum(['DRAFT', 'PUBLISHED'])
const userRole = z.enum(['STUDENT', 'ADMIN'])

export const createCategorySchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1).optional(),
  description: z.string().optional(),
  icon: z.string().optional(),
  difficulty: difficulty.optional(),
  estimatedTime: z.number().int().positive().optional(),
  sortOrder: z.number().int().optional(),
})

export const updateCategorySchema = createCategorySchema.partial().extend({
  isActive: z.boolean().optional(),
})

export const answerInputSchema = z.object({
  content: z.string().min(1),
  isCorrect: z.boolean(),
})

export const createQuestionSchema = z.object({
  content: z.string().min(1),
  categoryId: z.string().min(1),
  knowledgeArea: z.string().optional(),
  difficulty: difficulty.optional(),
  explanation: z.string().optional(),
  stepByStep: z.string().optional(),
  hint: z.string().optional(),
  status: questionStatus.optional(),
  answers: z.array(answerInputSchema).min(2).max(6),
})

export const updateQuestionSchema = z.object({
  content: z.string().min(1).optional(),
  categoryId: z.string().min(1).optional(),
  knowledgeArea: z.string().optional(),
  difficulty: difficulty.optional(),
  explanation: z.string().optional(),
  stepByStep: z.string().optional(),
  hint: z.string().optional(),
  status: questionStatus.optional(),
  answers: z.array(answerInputSchema).min(2).max(6).optional(),
})

export const createQuizSchema = z.object({
  title: z.string().min(1),
  slug: z.string().min(1).optional(),
  description: z.string().optional(),
  categoryId: z.string().min(1),
  difficulty: difficulty.optional(),
  estimatedTime: z.number().int().positive().optional(),
  timeLimit: z.number().int().positive().nullable().optional(),
  isMockTest: z.boolean().optional(),
  status: quizStatus.optional(),
  passingScore: z.number().int().nullable().optional(),
  questionIds: z.array(z.string()).optional(),
})

export const updateQuizSchema = createQuizSchema.partial()

export const updateQuizStatusSchema = z.object({
  status: quizStatus,
})

export const setQuizQuestionsSchema = z.object({
  questionIds: z.array(z.string()),
})

export const updateUserSchema = z.object({
  isActive: z.boolean().optional(),
  role: userRole.optional(),
})

export const updateSettingSchema = z.object({
  value: z.string(),
})
