import type { Request, Response, NextFunction } from 'express'
import { ZodError } from 'zod'
import { Prisma } from '@prisma/client'

export class AppError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public errors?: Record<string, string[]>,
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      message: err.message,
      errors: err.errors,
      statusCode: err.statusCode,
    })
    return
  }

  if (err instanceof ZodError) {
    const errors: Record<string, string[]> = {}
    err.issues.forEach((issue) => {
      const path = issue.path.join('.')
      if (!errors[path]) errors[path] = []
      errors[path].push(issue.message)
    })
    res.status(400).json({
      message: 'Dữ liệu không hợp lệ',
      errors,
      statusCode: 400,
    })
    return
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      res.status(409).json({
        message: 'Bản ghi với giá trị này đã tồn tại',
        statusCode: 409,
      })
      return
    }
    if (err.code === 'P2025') {
      res.status(404).json({
        message: 'Không tìm thấy bản ghi',
        statusCode: 404,
      })
      return
    }
  }

  console.error(err)
  res.status(500).json({
    message: 'Lỗi máy chủ nội bộ',
    statusCode: 500,
  })
}

export function notFoundHandler(_req: Request, res: Response): void {
  res.status(404).json({
    message: 'Không tìm thấy đường dẫn',
    statusCode: 404,
  })
}
