import path from 'path'
import { fileURLToPath } from 'url'
import swaggerJsdoc from 'swagger-jsdoc'
import swaggerUi from 'swagger-ui-express'
import { env } from './env.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const swaggerDefinition = {
  openapi: '3.0.0',
  info: {
    title: 'SAT2EZ API',
    version: '1.0.0',
    description:
      'REST API cho nền tảng luyện thi SAT Math — Digital SAT practice platform.\n\n' +
      '**Xác thực:** Gọi `POST /api/auth/login` để lấy token, sau đó bấm **Authorize** và nhập `Bearer <accessToken>`.\n\n' +
      '**Tài khoản demo:** `student@sat2ez.com` / `Password123!`',
    contact: {
      name: 'SAT2EZ',
      email: 'support@sat2ez.com',
    },
  },
  servers: [
    {
      url: `http://localhost:${env.PORT}`,
      description: 'Development',
    },
  ],
  tags: [
    { name: 'System', description: 'Health check & hệ thống' },
    { name: 'Auth', description: 'Đăng ký, đăng nhập, JWT' },
    { name: 'Categories', description: 'Chủ đề SAT Math' },
    { name: 'Quizzes', description: 'Bài luyện tập & mock test' },
    { name: 'Attempts', description: 'Làm bài, nộp bài, xem kết quả' },
    { name: 'Dashboard', description: 'Tổng quan học tập' },
    { name: 'Analytics', description: 'Phân tích tiến độ' },
    { name: 'Bookmarks', description: 'Đánh dấu câu hỏi' },
    { name: 'Notifications', description: 'Thông báo' },
    { name: 'Leaderboard', description: 'Bảng xếp hạng' },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
        description: 'Nhập access token từ POST /api/auth/login',
      },
    },
  },
}

export const swaggerSpec = swaggerJsdoc({
  definition: swaggerDefinition,
  apis: [
    path.join(__dirname, '../docs/schemas.ts'),
    path.join(__dirname, '../docs/paths.ts'),
  ],
})

export const swaggerUiOptions: swaggerUi.SwaggerUiOptions = {
  customSiteTitle: 'SAT2EZ API Docs',
  customCss: '.swagger-ui .topbar { display: none }',
  swaggerOptions: {
    persistAuthorization: true,
    docExpansion: 'list',
    filter: true,
    tagsSorter: 'alpha',
  },
}

export { swaggerUi }
