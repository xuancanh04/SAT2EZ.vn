/**
 * Smoke test for demo/mock services — run: npx tsx scripts/verify-demo.ts
 */
import { createSeedDatabase } from '../src/mocks/seedData.ts'
import { mockAuthService } from '../src/mocks/services/authMock.ts'
import { mockCategoryService } from '../src/mocks/services/categoryMock.ts'
import { mockQuizService } from '../src/mocks/services/quizMock.ts'
import {
  mockAttemptService,
  mockBookmarkService,
  mockDashboardService,
  mockLeaderboardService,
  mockNotificationService,
} from '../src/mocks/services/studentMock.ts'
import { mockAdminService } from '../src/mocks/services/adminMock.ts'
import { useAuthStore } from '../src/store/authStore.ts'

// In-memory localStorage for Node
const store: Record<string, string> = {}
globalThis.localStorage = {
  getItem: (k) => store[k] ?? null,
  setItem: (k, v) => {
    store[k] = v
  },
  removeItem: (k) => {
    delete store[k]
  },
  clear: () => {
    for (const k of Object.keys(store)) delete store[k]
  },
  key: () => null,
  length: 0,
}

store['sat2ez-mock-db'] = JSON.stringify(createSeedDatabase())

let passed = 0
let failed = 0

function ok(name: string) {
  passed++
  console.log(`  ✓ ${name}`)
}

function fail(name: string, err: unknown) {
  failed++
  console.error(`  ✗ ${name}:`, err instanceof Error ? err.message : err)
}

async function run() {
  console.log('\n=== SAT2EZ Demo Mode Smoke Test ===\n')

  // Auth
  try {
    const login = await mockAuthService.login({
      email: 'student@sat2ez.com',
      password: 'Password123!',
    })
    useAuthStore.getState().setAuth(login.user, login.tokens.accessToken, login.tokens.refreshToken)
    ok('Login student')
  } catch (e) {
    fail('Login student', e)
  }

  try {
    const bad = await mockAuthService.login({ email: 'x@y.com', password: 'wrong' })
    fail('Login should reject bad credentials', bad)
  } catch {
    ok('Login rejects bad credentials')
  }

  try {
    const me = await mockAuthService.getMe()
    if (me.email !== 'student@sat2ez.com') throw new Error('wrong user')
    ok('getMe')
  } catch (e) {
    fail('getMe', e)
  }

  // Categories & quizzes
  try {
    const cats = await mockCategoryService.getAll({ limit: 10 })
    if (cats.data.length < 4) throw new Error(`expected 4 categories, got ${cats.data.length}`)
    ok(`Categories (${cats.data.length})`)
  } catch (e) {
    fail('Categories', e)
  }

  try {
    const cat = await mockCategoryService.getBySlug('algebra')
    if (!cat.quizzes.length) throw new Error('no quizzes in algebra')
    ok(`Category detail (${cat.quizzes.length} quizzes)`)
  } catch (e) {
    fail('Category detail', e)
  }

  try {
    const practice = await mockQuizService.getAll({ isMockTest: false, limit: 20 })
    const mocks = await mockQuizService.getAll({ isMockTest: true, limit: 20 })
    if (practice.data.length < 5) throw new Error(`practice quizzes: ${practice.data.length}`)
    if (mocks.data.length < 2) throw new Error(`mock tests: ${mocks.data.length}`)
    ok(`Quizzes practice=${practice.data.length} mock=${mocks.data.length}`)
  } catch (e) {
    fail('Quizzes', e)
  }

  // Dashboard & history
  try {
    const dash = await mockDashboardService.getStats()
    if (dash.questionsPracticed < 1) throw new Error('no practice data')
    ok(`Dashboard (streak=${dash.studyStreak}, score=${dash.currentScore})`)
  } catch (e) {
    fail('Dashboard', e)
  }

  try {
    const history = await mockAttemptService.getHistory({ limit: 10 })
    if (!history.data.length) throw new Error('empty history')
    ok(`History (${history.data.length} items)`)
  } catch (e) {
    fail('History', e)
  }

  // Quiz flow
  try {
    const attempt = await mockAttemptService.start('algebra-basics')
    if (!attempt.questions.length) throw new Error('no questions')
    const q1 = attempt.questions[0]
    await mockAttemptService.saveAnswer(attempt.attemptId, {
      questionId: q1.id,
      answerId: q1.answers[0]?.id,
      currentIndex: 0,
    })
    const submitted = await mockAttemptService.submit(attempt.attemptId)
    if (!submitted.attemptId) throw new Error('no attemptId after submit')
    const result = await mockAttemptService.getResult(submitted.attemptId as string)
    const review = await mockAttemptService.getReview(submitted.attemptId as string)
    if (!result.scaledScore && result.scaledScore !== 0) throw new Error('no score')
    if (!review.questions.length) throw new Error('empty review')
    ok(`Quiz flow (score=${result.scaledScore}, review=${review.questions.length}q)`)
  } catch (e) {
    fail('Quiz flow', e)
  }

  // Bookmarks & notifications
  try {
    const bookmarks = await mockBookmarkService.getAll()
    ok(`Bookmarks (${bookmarks.length})`)
    const notifs = await mockNotificationService.getAll()
    const unread = await mockNotificationService.getUnreadCount()
    ok(`Notifications (${notifs.length}, unread=${unread.count})`)
  } catch (e) {
    fail('Bookmarks/Notifications', e)
  }

  try {
    const board = await mockLeaderboardService.getTop()
    if (!board.length) throw new Error('empty leaderboard')
    ok(`Leaderboard (${board.length})`)
  } catch (e) {
    fail('Leaderboard', e)
  }

  // Admin
  try {
    const adminLogin = await mockAuthService.login({
      email: 'admin@sat2ez.com',
      password: 'Password123!',
    })
    useAuthStore.getState().setAuth(
      adminLogin.user,
      adminLogin.tokens.accessToken,
      adminLogin.tokens.refreshToken,
    )
    const stats = await mockAdminService.getStats()
    const users = await mockAdminService.listUsers({ limit: 10 })
    const questions = await mockAdminService.listQuestions({ limit: 10 })
    const quizzes = await mockAdminService.listQuizzes({ limit: 10 })
    if (stats.totalUsers < 6) throw new Error('users count')
    ok(`Admin stats (users=${stats.totalUsers}, q=${stats.totalQuestions})`)
    ok(`Admin lists (users=${users.data.length}, questions=${questions.data.length}, quizzes=${quizzes.data.length})`)
  } catch (e) {
    fail('Admin', e)
  }

  try {
    const created = await mockAdminService.createCategory({
      name: 'Test Category',
      description: 'Smoke test',
    })
    await mockAdminService.updateCategory(created.id, { isActive: false })
    ok('Admin create/update category')
  } catch (e) {
    fail('Admin CRUD category', e)
  }

  // Extra flows
  try {
    useAuthStore.getState().setAuth(
      (await mockAuthService.login({ email: 'student@sat2ez.com', password: 'Password123!' })).user,
      'demo-access-token',
      'demo-refresh-token',
    )
    const resumed = await mockAttemptService.start('geometry-basics')
    if (resumed.attemptId !== 'seed-attempt-progress') {
      throw new Error(`expected resume seed-attempt-progress, got ${resumed.attemptId}`)
    }
    if (resumed.currentIndex !== 1) throw new Error(`expected index 1, got ${resumed.currentIndex}`)
    ok('Resume in-progress attempt')
  } catch (e) {
    fail('Resume in-progress attempt', e)
  }

  try {
    const { mockAnalyticsService } = await import('../src/mocks/services/studentMock.ts')
    const analytics = await mockAnalyticsService.getAnalytics()
    if (!analytics.weeklyProgress.length) throw new Error('no weekly data')
    ok(`Analytics (avg=${analytics.avgScore})`)
  } catch (e) {
    fail('Analytics', e)
  }

  try {
    const reg = await mockAuthService.register({
      email: `test-${Date.now()}@demo.com`,
      password: 'Password123!',
      firstName: 'Demo',
      lastName: 'User',
    })
    if (!reg.user.id) throw new Error('no user id')
    ok('Register new user')
  } catch (e) {
    fail('Register', e)
  }

  try {
    const toggled = await mockBookmarkService.toggle('seed-q-1')
    const again = await mockBookmarkService.toggle('seed-q-1')
    if (toggled.bookmarked !== true || again.bookmarked !== false) {
      throw new Error('toggle failed')
    }
    ok('Bookmark toggle')
  } catch (e) {
    fail('Bookmark toggle', e)
  }

  console.log(`\n--- Result: ${passed} passed, ${failed} failed ---\n`)
  process.exit(failed > 0 ? 1 : 0)
}

void run()
