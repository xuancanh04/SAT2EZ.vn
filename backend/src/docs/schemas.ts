/**
 * @openapi
 * components:
 *   schemas:
 *     Error:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 *           example: Email hoặc mật khẩu không đúng
 *         statusCode:
 *           type: integer
 *           example: 401
 *
 *     User:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *         email:
 *           type: string
 *           format: email
 *         firstName:
 *           type: string
 *         lastName:
 *           type: string
 *         avatarUrl:
 *           type: string
 *           nullable: true
 *         targetSatScore:
 *           type: integer
 *           nullable: true
 *         role:
 *           type: string
 *           enum: [STUDENT, ADMIN, TEACHER]
 *         createdAt:
 *           type: string
 *           format: date-time
 *
 *     AuthTokens:
 *       type: object
 *       properties:
 *         accessToken:
 *           type: string
 *         refreshToken:
 *           type: string
 *
 *     AuthResponse:
 *       type: object
 *       properties:
 *         user:
 *           $ref: '#/components/schemas/User'
 *         tokens:
 *           $ref: '#/components/schemas/AuthTokens'
 *
 *     RegisterRequest:
 *       type: object
 *       required: [email, password, firstName, lastName]
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           example: student@sat2ez.com
 *         password:
 *           type: string
 *           minLength: 8
 *           example: Password123!
 *         firstName:
 *           type: string
 *           example: Nguyễn
 *         lastName:
 *           type: string
 *           example: Văn A
 *
 *     LoginRequest:
 *       type: object
 *       required: [email, password]
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           example: student@sat2ez.com
 *         password:
 *           type: string
 *           example: Password123!
 *
 *     RefreshTokenRequest:
 *       type: object
 *       required: [refreshToken]
 *       properties:
 *         refreshToken:
 *           type: string
 *
 *     ForgotPasswordRequest:
 *       type: object
 *       required: [email]
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *
 *     ResetPasswordRequest:
 *       type: object
 *       required: [token, password]
 *       properties:
 *         token:
 *           type: string
 *         password:
 *           type: string
 *           minLength: 8
 *
 *     Category:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         name:
 *           type: string
 *         slug:
 *           type: string
 *         description:
 *           type: string
 *           nullable: true
 *         iconName:
 *           type: string
 *           nullable: true
 *         questionCount:
 *           type: integer
 *
 *     Quiz:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *         title:
 *           type: string
 *         slug:
 *           type: string
 *         description:
 *           type: string
 *           nullable: true
 *         type:
 *           type: string
 *           enum: [PRACTICE, MOCK_TEST, TOPIC]
 *         timeLimit:
 *           type: integer
 *           description: Thời gian làm bài (giây)
 *         questionCount:
 *           type: integer
 *
 *     StartAttemptRequest:
 *       type: object
 *       required: [quizSlug]
 *       properties:
 *         quizSlug:
 *           type: string
 *           example: algebra-basics
 *
 *     SaveAnswerRequest:
 *       type: object
 *       required: [questionId]
 *       properties:
 *         questionId:
 *           type: string
 *         answerId:
 *           type: string
 *           description: ID đáp án trắc nghiệm
 *         numericAnswer:
 *           type: string
 *           description: Đáp án dạng số (grid-in)
 *         isFlagged:
 *           type: boolean
 *         currentIndex:
 *           type: integer
 *
 *     BookmarkToggleRequest:
 *       type: object
 *       required: [questionId]
 *       properties:
 *         questionId:
 *           type: string
 *         note:
 *           type: string
 *
 *     MessageResponse:
 *       type: object
 *       properties:
 *         message:
 *           type: string
 */

export {}
