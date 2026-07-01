import type { AuthResponse, User } from '@/types'
import type {
  ForgotPasswordPayload,
  LoginPayload,
  RegisterPayload,
  ResetPasswordPayload,
} from '@/services/authService'
import { DEMO_PASSWORD } from '@/lib/demoMode'
import { requireUserId } from '../auth'
import { getMockDb, mutateMockDb } from '../store'
import { delay, genId, MockApiError, nowIso } from '../utils'

function toPublicUser(u: {
  id: string
  email: string
  firstName: string
  lastName: string
  role: 'STUDENT' | 'ADMIN'
  isActive: boolean
  targetSatScore?: number | null
  currentSatScore?: number | null
  studyGoal?: string | null
  avatarUrl?: string | null
  createdAt: string
  updatedAt: string
}): User {
  return {
    id: u.id,
    email: u.email,
    firstName: u.firstName,
    lastName: u.lastName,
    role: u.role,
    isActive: u.isActive,
    targetSatScore: u.targetSatScore,
    avatarUrl: u.avatarUrl,
    createdAt: u.createdAt,
    updatedAt: u.updatedAt,
  }
}

function makeTokens() {
  return {
    accessToken: 'demo-access-token',
    refreshToken: 'demo-refresh-token',
  }
}

export const mockAuthService = {
  login: async (payload: LoginPayload): Promise<AuthResponse> => {
    await delay()
    const db = getMockDb()
    const user = db.users.find((u) => u.email === payload.email)
    if (!user || !user.isActive || user.password !== payload.password) {
      throw new MockApiError(401, 'Email hoặc mật khẩu không đúng')
    }
    return { user: toPublicUser(user), tokens: makeTokens() }
  },

  register: async (payload: RegisterPayload): Promise<AuthResponse> => {
    await delay()
    const db = getMockDb()
    if (db.users.some((u) => u.email === payload.email)) {
      throw new MockApiError(409, 'Email đã được sử dụng')
    }
    const ts = nowIso()
    const newUser = {
      id: genId('user'),
      email: payload.email,
      password: payload.password,
      firstName: payload.firstName,
      lastName: payload.lastName,
      role: 'STUDENT' as const,
      isActive: true,
      targetSatScore: 700,
      currentSatScore: null,
      studyGoal: null,
      avatarUrl: null,
      createdAt: ts,
      updatedAt: ts,
    }
    mutateMockDb((d) => {
      d.users.push(newUser)
    })
    return { user: toPublicUser(newUser), tokens: makeTokens() }
  },

  logout: async (): Promise<void> => {
    await delay(50)
  },

  forgotPassword: async (payload: ForgotPasswordPayload): Promise<{ message: string }> => {
    await delay()
    void payload
    return { message: 'Nếu tài khoản tồn tại, liên kết đặt lại đã được gửi (chế độ demo)' }
  },

  resetPassword: async (payload: ResetPasswordPayload): Promise<{ message: string }> => {
    await delay()
    if (!payload.token) {
      throw new MockApiError(400, 'Token đặt lại mật khẩu không hợp lệ hoặc đã hết hạn')
    }
    return { message: 'Đặt lại mật khẩu thành công (chế độ demo)' }
  },

  getMe: async () => {
    await delay()
    const userId = requireUserId()
    const db = getMockDb()
    const user = db.users.find((u) => u.id === userId)
    if (!user) throw new MockApiError(404, 'Không tìm thấy người dùng')
    const achievements = db.achievements
      .filter((a) => a.userId === userId)
      .map((a) => ({
        id: a.id,
        title: a.title,
        description: a.description,
        icon: a.icon,
        earnedAt: a.earnedAt,
      }))
    return {
      ...toPublicUser(user),
      currentSatScore: user.currentSatScore,
      studyGoal: user.studyGoal,
      achievements,
    }
  },

  loginWithGoogle: (): void => {
    window.alert('Google OAuth không khả dụng trong chế độ demo. Dùng student@sat2ez.com / Password123!')
  },

  loginAsDemo: async (role: 'STUDENT' | 'ADMIN'): Promise<AuthResponse> => {
    const email = role === 'ADMIN' ? 'admin@sat2ez.com' : 'student@sat2ez.com'
    return mockAuthService.login({ email, password: DEMO_PASSWORD })
  },
}
