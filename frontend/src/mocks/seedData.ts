import type { Difficulty } from '@/services/categoryService'
import { DEMO_PASSWORD } from '@/lib/demoMode'
import { nowIso } from './utils'

export type QuestionStatus = 'DRAFT' | 'PUBLISHED'
export type QuizStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED'
export type AttemptStatus = 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED'
export type UserRole = 'STUDENT' | 'ADMIN'

export interface MockUser {
  id: string
  email: string
  password: string
  firstName: string
  lastName: string
  role: UserRole
  isActive: boolean
  targetSatScore: number | null
  currentSatScore: number | null
  studyGoal: string | null
  avatarUrl: string | null
  createdAt: string
  updatedAt: string
}

export interface MockCategory {
  id: string
  name: string
  slug: string
  description: string | null
  icon: string | null
  difficulty: Difficulty
  estimatedTime: number
  questionCount: number
  quizCount: number
  sortOrder: number
  isActive: boolean
  updatedAt: string
}

export interface MockAnswer {
  id: string
  questionId: string
  content: string
  isCorrect: boolean
  sortOrder: number
}

export interface MockQuestion {
  id: string
  content: string
  categoryId: string
  knowledgeArea: string | null
  difficulty: Difficulty
  status: QuestionStatus
  type: string
  explanation: string | null
  stepByStep: string | null
  hint: string | null
  formula: string | null
  createdAt: string
  updatedAt: string
}

export interface MockQuiz {
  id: string
  title: string
  slug: string
  description: string | null
  categoryId: string
  difficulty: Difficulty
  estimatedTime: number
  timeLimit: number | null
  isMockTest: boolean
  questionCount: number
  status: QuizStatus
  passingScore: number | null
  questionIds: string[]
  updatedAt: string
}

export interface MockUserAnswer {
  questionId: string
  answerId: string | null
  numericAnswer: string | null
  isCorrect: boolean | null
  isFlagged: boolean
  timeSpent: number
}

export interface MockAttempt {
  id: string
  userId: string
  quizId: string
  status: AttemptStatus
  startedAt: string
  completedAt: string | null
  timeSpent: number | null
  currentIndex: number
  flaggedIds: string[]
  userAnswers: MockUserAnswer[]
}

export interface MockResult {
  id: string
  attemptId: string
  scaledScore: number
  rawScore: number
  totalQuestions: number
  correctCount: number
  wrongCount: number
  skippedCount: number
  accuracy: number
  completionTime: number
  predictedScore: number
  weakTopics: string[]
  strongTopics: string[]
  categoryBreakdown: Record<string, number>
}

export interface MockBookmark {
  id: string
  userId: string
  questionId: string
  note: string | null
  createdAt: string
}

export interface MockNotification {
  id: string
  userId: string
  title: string
  message: string
  type: string
  isRead: boolean
  link: string | null
  createdAt: string
}

export interface MockSetting {
  id: string
  key: string
  value: string
  type: string
  group: string
  updatedAt: string
}

export interface MockAchievement {
  id: string
  userId: string
  title: string
  description: string
  icon: string
  earnedAt: string
}

export interface MockDatabase {
  users: MockUser[]
  categories: MockCategory[]
  questions: MockQuestion[]
  answers: MockAnswer[]
  quizzes: MockQuiz[]
  attempts: MockAttempt[]
  results: MockResult[]
  bookmarks: MockBookmark[]
  notifications: MockNotification[]
  settings: MockSetting[]
  achievements: MockAchievement[]
}

const ts = nowIso()

function daysAgo(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() - days)
  return d.toISOString()
}

function user(
  id: string,
  email: string,
  firstName: string,
  lastName: string,
  role: UserRole,
  extra?: Partial<MockUser>,
): MockUser {
  return {
    id,
    email,
    password: DEMO_PASSWORD,
    firstName,
    lastName,
    role,
    isActive: true,
    targetSatScore: role === 'STUDENT' ? 750 : 800,
    currentSatScore: role === 'STUDENT' ? 680 : null,
    studyGoal: role === 'STUDENT' ? 'Luyện tập 30 phút mỗi ngày' : null,
    avatarUrl: null,
    createdAt: ts,
    updatedAt: ts,
    ...extra,
  }
}

const users: MockUser[] = [
  user('seed-student-1', 'student@sat2ez.com', 'Minh', 'Nguyễn', 'STUDENT', {
    targetSatScore: 750,
    currentSatScore: 680,
    studyGoal: 'Luyện tập 30 phút mỗi ngày',
  }),
  user('seed-student-2', 'lan.tran@sat2ez.com', 'Lan', 'Trần', 'STUDENT', {
    targetSatScore: 800,
    currentSatScore: 720,
    studyGoal: 'Đạt 800 điểm Toán',
  }),
  user('seed-student-3', 'hoang.pham@sat2ez.com', 'Hoàng', 'Phạm', 'STUDENT', {
    targetSatScore: 700,
    currentSatScore: 650,
    studyGoal: 'Ôn thi tháng 6',
  }),
  user('seed-student-4', 'mai.le@sat2ez.com', 'Mai', 'Lê', 'STUDENT', {
    targetSatScore: 780,
    currentSatScore: 710,
    studyGoal: 'Luyện đề mỗi tuần',
  }),
  user('seed-student-5', 'duc.vo@sat2ez.com', 'Đức', 'Võ', 'STUDENT', {
    targetSatScore: 720,
    currentSatScore: 640,
    studyGoal: 'Cải thiện đại số',
  }),
  user('seed-admin-1', 'admin@sat2ez.com', 'Admin', 'SAT2EZ', 'ADMIN', {
    targetSatScore: 800,
    currentSatScore: null,
    studyGoal: null,
  }),
]

const categories: MockCategory[] = [
  { id: 'seed-cat-algebra', name: 'Đại số', slug: 'algebra', description: 'Phương trình, bất phương trình và hệ phương trình', icon: null, difficulty: 'MEDIUM', estimatedTime: 45, questionCount: 0, quizCount: 0, sortOrder: 1, isActive: true, updatedAt: ts },
  { id: 'seed-cat-advanced', name: 'Toán nâng cao', slug: 'advanced-math', description: 'Đa thức, phương trình bậc hai và hàm mũ', icon: null, difficulty: 'HARD', estimatedTime: 50, questionCount: 0, quizCount: 0, sortOrder: 2, isActive: true, updatedAt: ts },
  { id: 'seed-cat-data', name: 'Giải quyết vấn đề & Phân tích dữ liệu', slug: 'problem-solving-data', description: 'Tỷ lệ, phần trăm và thống kê', icon: null, difficulty: 'MEDIUM', estimatedTime: 40, questionCount: 0, quizCount: 0, sortOrder: 3, isActive: true, updatedAt: ts },
  { id: 'seed-cat-geometry', name: 'Hình học & Lượng giác', slug: 'geometry-trigonometry', description: 'Góc, tam giác, đường tròn và lượng giác', icon: null, difficulty: 'HARD', estimatedTime: 55, questionCount: 0, quizCount: 0, sortOrder: 4, isActive: true, updatedAt: ts },
]

const questionsData = [
  { id: 'seed-q-1', categoryId: 'seed-cat-algebra', content: 'Nếu $3x + 7 = 22$, giá trị của $x$ là?', knowledgeArea: 'Phương trình bậc nhất', difficulty: 'EASY' as Difficulty, explanation: 'Trừ 7: $3x=15$, chia 3: $x=5$.', stepByStep: '1. $3x+7=22$\n2. $3x=15$\n3. $x=5$', answers: [{ content: '3', correct: false }, { content: '5', correct: true }, { content: '7', correct: false }, { content: '15', correct: false }] },
  { id: 'seed-q-2', categoryId: 'seed-cat-algebra', content: 'Giải: $2x - 5 = 11$', knowledgeArea: 'Phương trình bậc nhất', difficulty: 'EASY' as Difficulty, explanation: '$2x=16$, $x=8$.', stepByStep: '1. $2x=16$\n2. $x=8$', answers: [{ content: '6', correct: false }, { content: '8', correct: true }, { content: '10', correct: false }, { content: '16', correct: false }] },
  { id: 'seed-q-3', categoryId: 'seed-cat-algebra', content: 'Nếu $x + y = 10$ và $x - y = 4$, giá trị $x$ là?', knowledgeArea: 'Hệ phương trình', difficulty: 'MEDIUM' as Difficulty, explanation: 'Cộng hai PT: $2x=14$, $x=7$.', stepByStep: '1. Cộng PT: $2x=14$\n2. $x=7$', answers: [{ content: '5', correct: false }, { content: '7', correct: true }, { content: '8', correct: false }, { content: '10', correct: false }] },
  { id: 'seed-q-4', categoryId: 'seed-cat-advanced', content: 'Nghiệm của $x^2 - 5x + 6 = 0$ là?', knowledgeArea: 'Phương trình bậc hai', difficulty: 'MEDIUM' as Difficulty, explanation: '$(x-2)(x-3)=0$, $x=2$ hoặc $x=3$.', stepByStep: '1. Phân tích: $(x-2)(x-3)=0$\n2. $x=2$ hoặc $x=3$', answers: [{ content: '2 và 3', correct: true }, { content: '1 và 6', correct: false }, { content: '-2 và -3', correct: false }, { content: '5 và 6', correct: false }] },
  { id: 'seed-q-5', categoryId: 'seed-cat-advanced', content: 'Giá trị của $2^3 \\times 2^2$?', knowledgeArea: 'Hàm mũ', difficulty: 'EASY' as Difficulty, explanation: '$2^{3+2}=2^5=32$.', stepByStep: '1. $2^3 \\times 2^2 = 2^5$\n2. $= 32$', answers: [{ content: '16', correct: false }, { content: '32', correct: true }, { content: '64', correct: false }, { content: '128', correct: false }] },
  { id: 'seed-q-6', categoryId: 'seed-cat-data', content: 'Một mặt hàng giảm 20% từ 500.000đ. Giá sau giảm?', knowledgeArea: 'Phần trăm', difficulty: 'MEDIUM' as Difficulty, explanation: 'Giảm 20% = còn 80%. $500.000 \\times 0.8 = 400.000$.', stepByStep: '1. Giảm 20% → còn 80%\n2. $500.000 \\times 0.8 = 400.000$', answers: [{ content: '400.000đ', correct: true }, { content: '450.000đ', correct: false }, { content: '480.000đ', correct: false }, { content: '100.000đ', correct: false }] },
  { id: 'seed-q-7', categoryId: 'seed-cat-data', content: 'Trung bình của 4, 6, 8, 10 là?', knowledgeArea: 'Thống kê', difficulty: 'EASY' as Difficulty, explanation: '$(4+6+8+10)/4 = 28/4 = 7$.', stepByStep: '1. Tổng = 28\n2. TB = 28/4 = 7', answers: [{ content: '6', correct: false }, { content: '7', correct: true }, { content: '8', correct: false }, { content: '9', correct: false }] },
  { id: 'seed-q-8', categoryId: 'seed-cat-geometry', content: 'Tổng các góc trong tam giác là?', knowledgeArea: 'Hình học', difficulty: 'EASY' as Difficulty, explanation: 'Tổng góc tam giác luôn bằng 180°.', stepByStep: '1. Định lý: tổng góc tam giác = 180°', answers: [{ content: '90°', correct: false }, { content: '180°', correct: true }, { content: '270°', correct: false }, { content: '360°', correct: false }] },
  { id: 'seed-q-9', categoryId: 'seed-cat-geometry', content: 'Diện tích hình tròn bán kính $r$ là?', knowledgeArea: 'Hình học', difficulty: 'MEDIUM' as Difficulty, explanation: 'Công thức: $S = \\pi r^2$.', stepByStep: '1. Công thức diện tích hình tròn: $S=\\pi r^2$', answers: [{ content: '$\\pi r^2$', correct: true }, { content: '$2\\pi r$', correct: false }, { content: '$\\pi r$', correct: false }, { content: '$r^2$', correct: false }] },
  { id: 'seed-q-10', categoryId: 'seed-cat-algebra', content: 'Nếu $5x = 35$, thì $x$ bằng?', knowledgeArea: 'Phương trình bậc nhất', difficulty: 'EASY' as Difficulty, explanation: '$x = 35/5 = 7$.', stepByStep: '1. $x = 35/5 = 7$', answers: [{ content: '5', correct: false }, { content: '7', correct: true }, { content: '35', correct: false }, { content: '40', correct: false }] },
]

const questions: MockQuestion[] = []
const answers: MockAnswer[] = []

for (const q of questionsData) {
  questions.push({
    id: q.id,
    content: q.content,
    categoryId: q.categoryId,
    knowledgeArea: q.knowledgeArea,
    difficulty: q.difficulty,
    status: 'PUBLISHED',
    type: 'MULTIPLE_CHOICE',
    explanation: q.explanation,
    stepByStep: q.stepByStep,
    hint: null,
    formula: null,
    createdAt: ts,
    updatedAt: ts,
  })
  q.answers.forEach((a, i) => {
    answers.push({
      id: `${q.id}-ans-${i}`,
      questionId: q.id,
      content: a.content,
      isCorrect: a.correct,
      sortOrder: i,
    })
  })
}

for (const cat of categories) {
  cat.questionCount = questions.filter((q) => q.categoryId === cat.id).length
}

const quizzesData = [
  { id: 'seed-quiz-1', title: 'Đại số cơ bản', slug: 'algebra-basics', description: 'Luyện phương trình bậc nhất', categoryId: 'seed-cat-algebra', difficulty: 'EASY' as Difficulty, estimatedTime: 15, timeLimit: 20, isMockTest: false, questionIds: ['seed-q-1', 'seed-q-2', 'seed-q-10'] },
  { id: 'seed-quiz-2', title: 'Hệ phương trình', slug: 'algebra-systems', description: 'Luyện hệ phương trình', categoryId: 'seed-cat-algebra', difficulty: 'MEDIUM' as Difficulty, estimatedTime: 20, timeLimit: 25, isMockTest: false, questionIds: ['seed-q-3'] },
  { id: 'seed-quiz-3', title: 'Phương trình bậc hai', slug: 'quadratic-equations', description: 'Luyện PT bậc hai', categoryId: 'seed-cat-advanced', difficulty: 'MEDIUM' as Difficulty, estimatedTime: 15, timeLimit: 20, isMockTest: false, questionIds: ['seed-q-4', 'seed-q-5'] },
  { id: 'seed-quiz-4', title: 'Phân tích dữ liệu', slug: 'data-analysis', description: 'Phần trăm và thống kê', categoryId: 'seed-cat-data', difficulty: 'MEDIUM' as Difficulty, estimatedTime: 15, timeLimit: 20, isMockTest: false, questionIds: ['seed-q-6', 'seed-q-7'] },
  { id: 'seed-quiz-5', title: 'Hình học cơ bản', slug: 'geometry-basics', description: 'Góc và diện tích', categoryId: 'seed-cat-geometry', difficulty: 'MEDIUM' as Difficulty, estimatedTime: 15, timeLimit: 20, isMockTest: false, questionIds: ['seed-q-8', 'seed-q-9'] },
  { id: 'seed-quiz-6', title: 'Đề thi thử SAT Toán #1', slug: 'sat-mock-1', description: 'Đề thi thử toàn diện - 5 câu', categoryId: 'seed-cat-algebra', difficulty: 'HARD' as Difficulty, estimatedTime: 40, timeLimit: 45, isMockTest: true, questionIds: ['seed-q-1', 'seed-q-3', 'seed-q-4', 'seed-q-6', 'seed-q-8'] },
  { id: 'seed-quiz-7', title: 'Đề thi thử SAT Toán #2', slug: 'sat-mock-2', description: 'Đề thi thử toàn diện - 5 câu', categoryId: 'seed-cat-advanced', difficulty: 'HARD' as Difficulty, estimatedTime: 40, timeLimit: 45, isMockTest: true, questionIds: ['seed-q-2', 'seed-q-5', 'seed-q-7', 'seed-q-9', 'seed-q-10'] },
]

const quizzes: MockQuiz[] = quizzesData.map((q) => ({
  id: q.id,
  title: q.title,
  slug: q.slug,
  description: q.description,
  categoryId: q.categoryId,
  difficulty: q.difficulty,
  estimatedTime: q.estimatedTime,
  timeLimit: q.timeLimit,
  isMockTest: q.isMockTest,
  questionCount: q.questionIds.length,
  status: 'PUBLISHED',
  passingScore: 60,
  questionIds: q.questionIds,
  updatedAt: ts,
}))

for (const cat of categories) {
  cat.quizCount = quizzes.filter((q) => q.categoryId === cat.id && q.status === 'PUBLISHED').length
}

function getCorrectAnswerId(questionId: string): string | undefined {
  return answers.find((a) => a.questionId === questionId && a.isCorrect)?.id
}

function getWrongAnswerId(questionId: string): string | undefined {
  return answers.find((a) => a.questionId === questionId && !a.isCorrect)?.id
}

function buildCompletedAttempt(
  id: string,
  userId: string,
  quizId: string,
  correctCount: number,
  totalAnswered: number,
  timeSpent: number,
  completedAt: string,
): { attempt: MockAttempt; result: MockResult } {
  const quiz = quizzes.find((q) => q.id === quizId)!
  const questionsList = quiz.questionIds
  const userAnswers: MockUserAnswer[] = []

  for (let j = 0; j < questionsList.length; j++) {
    const qId = questionsList[j]
    const isCorrect = j < correctCount
    userAnswers.push({
      questionId: qId,
      answerId: isCorrect ? (getCorrectAnswerId(qId) ?? null) : (getWrongAnswerId(qId) ?? null),
      numericAnswer: null,
      isCorrect,
      isFlagged: false,
      timeSpent: 60,
    })
  }

  const wrongCount = totalAnswered - correctCount
  const skippedCount = questionsList.length - totalAnswered
  const accuracy = questionsList.length > 0 ? (correctCount / questionsList.length) * 100 : 0
  const scaledScore = Math.round(400 + (correctCount / questionsList.length) * 400)

  const startedAt = new Date(new Date(completedAt).getTime() - timeSpent * 1000).toISOString()

  const attempt: MockAttempt = {
    id,
    userId,
    quizId,
    status: 'COMPLETED',
    startedAt,
    completedAt,
    timeSpent,
    currentIndex: questionsList.length,
    flaggedIds: [],
    userAnswers,
  }

  const result: MockResult = {
    id: `result-${id}`,
    attemptId: id,
    scaledScore,
    rawScore: correctCount,
    totalQuestions: questionsList.length,
    correctCount,
    wrongCount,
    skippedCount,
    accuracy,
    completionTime: timeSpent,
    predictedScore: scaledScore + 20,
    weakTopics: ['Phần trăm', 'Hình học'],
    strongTopics: ['Phương trình bậc nhất', 'Thống kê'],
    categoryBreakdown: { algebra: 80, geometry: 50, data: 70 },
  }

  return { attempt, result }
}

const attempts: MockAttempt[] = []
const results: MockResult[] = []

const studentAttempts = [
  { id: 'seed-attempt-1', quizId: 'seed-quiz-1', daysAgo: 7, correct: 2, total: 3, timeSpent: 720 },
  { id: 'seed-attempt-2', quizId: 'seed-quiz-3', daysAgo: 5, correct: 2, total: 2, timeSpent: 600 },
  { id: 'seed-attempt-3', quizId: 'seed-quiz-4', daysAgo: 3, correct: 1, total: 2, timeSpent: 480 },
  { id: 'seed-attempt-4', quizId: 'seed-quiz-6', daysAgo: 1, correct: 4, total: 5, timeSpent: 2100 },
]

for (const cfg of studentAttempts) {
  const { attempt, result } = buildCompletedAttempt(
    cfg.id,
    'seed-student-1',
    cfg.quizId,
    cfg.correct,
    cfg.total,
    cfg.timeSpent,
    daysAgo(cfg.daysAgo),
  )
  attempts.push(attempt)
  results.push(result)
}

attempts.push({
  id: 'seed-attempt-progress',
  userId: 'seed-student-1',
  quizId: 'seed-quiz-5',
  status: 'IN_PROGRESS',
  startedAt: ts,
  completedAt: null,
  timeSpent: null,
  currentIndex: 1,
  flaggedIds: ['seed-q-9'],
  userAnswers: [
    {
      questionId: 'seed-q-8',
      answerId: getCorrectAnswerId('seed-q-8') ?? null,
      numericAnswer: null,
      isCorrect: true,
      isFlagged: false,
      timeSpent: 45,
    },
  ],
})

const otherScores = [
  { userId: 'seed-student-2', score: 750 },
  { userId: 'seed-student-3', score: 690 },
  { userId: 'seed-student-4', score: 720 },
  { userId: 'seed-student-5', score: 660 },
]

otherScores.forEach((s, i) => {
  const id = `seed-attempt-other-${i + 1}`
  const correct = Math.round(s.score / 80)
  const { attempt, result } = buildCompletedAttempt(
    id,
    s.userId,
    'seed-quiz-6',
    correct,
    5,
    2400,
    ts,
  )
  result.scaledScore = s.score
  result.predictedScore = s.score
  attempts.push(attempt)
  results.push(result)
})

const bookmarks: MockBookmark[] = ['seed-q-3', 'seed-q-4', 'seed-q-6', 'seed-q-8'].map((qId, i) => ({
  id: `seed-bookmark-${i + 1}`,
  userId: 'seed-student-1',
  questionId: qId,
  note: 'Cần ôn lại',
  createdAt: daysAgo(i + 2),
}))

const achievements: MockAchievement[] = [
  { id: 'seed-ach-1', userId: 'seed-student-1', title: 'Khởi đầu tốt', description: 'Hoàn thành bài luyện tập đầu tiên', icon: '🎯', earnedAt: daysAgo(7) },
  { id: 'seed-ach-2', userId: 'seed-student-1', title: 'Chuỗi 3 ngày', description: 'Luyện tập 3 ngày liên tiếp', icon: '🔥', earnedAt: daysAgo(3) },
  { id: 'seed-ach-3', userId: 'seed-student-1', title: 'Điểm 700+', description: 'Đạt điểm dự đoán trên 700', icon: '⭐', earnedAt: daysAgo(1) },
  { id: 'seed-ach-4', userId: 'seed-student-1', title: 'Đề thi thử', description: 'Hoàn thành đề thi thử đầu tiên', icon: '📝', earnedAt: daysAgo(1) },
]

const notifications: MockNotification[] = [
  { id: 'seed-notif-1', userId: 'seed-student-1', title: 'Chào mừng đến SAT2EZ!', message: 'Bắt đầu luyện tập ngay để đạt điểm mục tiêu.', type: 'INFO', isRead: true, link: '/practice', createdAt: daysAgo(10) },
  { id: 'seed-notif-2', userId: 'seed-student-1', title: 'Đạt thành tích mới!', message: 'Bạn vừa nhận huy hiệu "Điểm 700+".', type: 'ACHIEVEMENT', isRead: false, link: '/profile', createdAt: daysAgo(1) },
  { id: 'seed-notif-3', userId: 'seed-student-1', title: 'Nhắc luyện tập', message: 'Bạn chưa luyện tập hôm nay. Hãy dành 30 phút nhé!', type: 'REMINDER', isRead: false, link: '/dashboard', createdAt: ts },
  { id: 'seed-notif-4', userId: 'seed-student-1', title: 'Kết quả đề thi thử', message: 'Xem kết quả đề SAT Toán #1 bạn vừa làm.', type: 'SUCCESS', isRead: false, link: '/history', createdAt: daysAgo(1) },
  { id: 'seed-notif-5', userId: 'seed-student-1', title: 'Chủ đề mới', message: 'Chủ đề Hình học & Lượng giác đã có thêm câu hỏi.', type: 'INFO', isRead: true, link: '/categories/geometry-trigonometry', createdAt: daysAgo(5) },
]

const settings: MockSetting[] = [
  { id: 'seed-setting-1', key: 'site_name', value: 'SAT2EZ', type: 'string', group: 'general', updatedAt: ts },
  { id: 'seed-setting-2', key: 'max_quiz_attempts', value: '3', type: 'number', group: 'quiz', updatedAt: ts },
  { id: 'seed-setting-3', key: 'default_time_limit', value: '60', type: 'number', group: 'quiz', updatedAt: ts },
  { id: 'seed-setting-4', key: 'maintenance_mode', value: 'false', type: 'boolean', group: 'general', updatedAt: ts },
]

export function createSeedDatabase(): MockDatabase {
  return {
    users: structuredClone(users),
    categories: structuredClone(categories),
    questions: structuredClone(questions),
    answers: structuredClone(answers),
    quizzes: structuredClone(quizzes),
    attempts: structuredClone(attempts),
    results: structuredClone(results),
    bookmarks: structuredClone(bookmarks),
    notifications: structuredClone(notifications),
    settings: structuredClone(settings),
    achievements: structuredClone(achievements),
  }
}

export function getCategoryById(db: MockDatabase, id: string): MockCategory | undefined {
  return db.categories.find((c) => c.id === id)
}

export function getQuestionAnswers(db: MockDatabase, questionId: string): MockAnswer[] {
  return db.answers
    .filter((a) => a.questionId === questionId)
    .sort((a, b) => a.sortOrder - b.sortOrder)
}

export function recalcCategoryCounts(db: MockDatabase, categoryId: string): void {
  const cat = db.categories.find((c) => c.id === categoryId)
  if (!cat) return
  cat.questionCount = db.questions.filter((q) => q.categoryId === categoryId).length
  cat.quizCount = db.quizzes.filter((q) => q.categoryId === categoryId && q.status === 'PUBLISHED').length
  cat.updatedAt = nowIso()
}

export function recalcQuizQuestionCount(db: MockDatabase, quizId: string): void {
  const quiz = db.quizzes.find((q) => q.id === quizId)
  if (!quiz) return
  quiz.questionCount = quiz.questionIds.length
  quiz.updatedAt = nowIso()
}
