import { UserRoleName } from '@prisma/client'
import { prisma } from '../config/database.js'
import { AppError } from '../middlewares/errorHandler.js'
import {
  comparePassword,
  generateAccessToken,
  generateRefreshToken,
  generateResetToken,
  hashPassword,
  sanitizeUser,
  verifyRefreshToken,
} from '../utils/auth.js'
import { sendPasswordResetEmail } from './email.service.js'

const userSelect = {
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  avatarUrl: true,
  targetSatScore: true,
  isActive: true,
  createdAt: true,
  updatedAt: true,
  role: { select: { name: true } },
} as const

export class AuthService {
  async register(data: {
    email: string
    password: string
    firstName: string
    lastName: string
  }) {
    const existing = await prisma.user.findUnique({ where: { email: data.email } })
    if (existing) {
      throw new AppError(409, 'Email đã được đăng ký')
    }

    const studentRole = await prisma.role.findUnique({
      where: { name: UserRoleName.STUDENT },
    })
    if (!studentRole) {
      throw new AppError(500, 'Vai trò mặc định chưa được cấu hình')
    }

    const hashedPassword = await hashPassword(data.password)
    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        firstName: data.firstName,
        lastName: data.lastName,
        roleId: studentRole.id,
      },
      select: userSelect,
    })

    const tokens = await this.generateTokens(user.id, user.role.name)
    return { user: sanitizeUser(user), tokens }
  }

  async login(email: string, password: string) {
    const user = await prisma.user.findUnique({
      where: { email },
      select: { ...userSelect, password: true },
    })

    if (!user || !user.isActive) {
      throw new AppError(401, 'Email hoặc mật khẩu không đúng')
    }

    const valid = await comparePassword(password, user.password)
    if (!valid) {
      throw new AppError(401, 'Email hoặc mật khẩu không đúng')
    }

    const { password: _, ...userWithoutPassword } = user
    const tokens = await this.generateTokens(user.id, user.role.name)
    return { user: sanitizeUser(userWithoutPassword), tokens }
  }

  async logout(userId: string) {
    await prisma.user.update({
      where: { id: userId },
      data: { refreshToken: null },
    })
  }

  async refresh(refreshToken: string) {
    const payload = verifyRefreshToken(refreshToken)
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
      select: { id: true, refreshToken: true, isActive: true, role: { select: { name: true } } },
    })

    if (!user || !user.isActive || user.refreshToken !== refreshToken) {
      throw new AppError(401, 'Invalid refresh token')
    }

    const accessToken = generateAccessToken({
      userId: user.id,
      role: user.role.name,
    })

    return { accessToken }
  }

  async forgotPassword(email: string) {
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      return { message: 'Nếu tài khoản tồn tại, liên kết đặt lại đã được gửi' }
    }

    const resetToken = generateResetToken()
    const resetTokenExp = new Date(Date.now() + 60 * 60 * 1000)

    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken, resetTokenExp },
    })

    try {
      await sendPasswordResetEmail(email, resetToken)
    } catch (err) {
      console.error('[email] Failed to send password reset:', err)
    }

    return { message: 'Nếu tài khoản tồn tại, liên kết đặt lại đã được gửi' }
  }

  async resetPassword(token: string, password: string) {
    const user = await prisma.user.findFirst({
      where: {
        resetToken: token,
        resetTokenExp: { gt: new Date() },
      },
    })

    if (!user) {
      throw new AppError(400, 'Token đặt lại mật khẩu không hợp lệ hoặc đã hết hạn')
    }

    const hashedPassword = await hashPassword(password)
    await prisma.user.update({
      where: { id: user.id },
      data: {
        password: hashedPassword,
        resetToken: null,
        resetTokenExp: null,
      },
    })

    return { message: 'Đặt lại mật khẩu thành công' }
  }

  async getMe(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        ...userSelect,
        currentSatScore: true,
        studyGoal: true,
        achievements: { orderBy: { earnedAt: 'desc' } },
      },
    })

    if (!user) {
      throw new AppError(404, 'Không tìm thấy người dùng')
    }

    return {
      ...sanitizeUser(user),
      currentSatScore: user.currentSatScore,
      studyGoal: user.studyGoal,
      achievements: user.achievements.map((a) => ({
        id: a.id,
        title: a.title,
        description: a.description,
        icon: a.icon,
        earnedAt: a.earnedAt.toISOString(),
      })),
    }
  }

  private async generateTokens(userId: string, role: string) {
    const payload = { userId, role }
    const accessToken = generateAccessToken(payload)
    const refreshToken = generateRefreshToken(payload)

    await prisma.user.update({
      where: { id: userId },
      data: { refreshToken },
    })

    return { accessToken, refreshToken }
  }
}

export const authService = new AuthService()
