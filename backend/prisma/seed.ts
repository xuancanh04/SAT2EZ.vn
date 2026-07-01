import { PrismaClient, UserRoleName, Difficulty, QuestionType, QuizStatus, QuestionStatus, AttemptStatus, NotificationType } from '@prisma/client'
import bcrypt from 'bcrypt'

const prisma = new PrismaClient()

const DEMO_PASSWORD = 'Password123!'

async function clearDemoData() {
  await prisma.result.deleteMany()
  await prisma.userAnswer.deleteMany()
  await prisma.quizAttempt.deleteMany()
  await prisma.bookmark.deleteMany()
  await prisma.notification.deleteMany()
  await prisma.userAchievement.deleteMany()
  await prisma.activityLog.deleteMany()
  await prisma.quizQuestion.deleteMany()
  await prisma.answer.deleteMany()
  await prisma.question.deleteMany()
  await prisma.quiz.deleteMany()
  await prisma.category.deleteMany()
}

async function main() {
  console.log('Đang seed dữ liệu demo...')
  await clearDemoData()

  const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, 12)

  const studentRole = await prisma.role.upsert({
    where: { name: UserRoleName.STUDENT },
    update: {},
    create: { name: UserRoleName.STUDENT, description: 'Học sinh' },
  })

  const adminRole = await prisma.role.upsert({
    where: { name: UserRoleName.ADMIN },
    update: {},
    create: { name: UserRoleName.ADMIN, description: 'Quản trị viên' },
  })

  const users = [
    { id: 'seed-student-1', email: 'student@sat2ez.com', firstName: 'Minh', lastName: 'Nguyễn', targetSatScore: 750, currentSatScore: 680, studyGoal: 'Luyện tập 30 phút mỗi ngày', roleId: studentRole.id },
    { id: 'seed-student-2', email: 'lan.tran@sat2ez.com', firstName: 'Lan', lastName: 'Trần', targetSatScore: 800, currentSatScore: 720, studyGoal: 'Đạt 800 điểm Toán', roleId: studentRole.id },
    { id: 'seed-student-3', email: 'hoang.pham@sat2ez.com', firstName: 'Hoàng', lastName: 'Phạm', targetSatScore: 700, currentSatScore: 650, studyGoal: 'Ôn thi tháng 6', roleId: studentRole.id },
    { id: 'seed-student-4', email: 'mai.le@sat2ez.com', firstName: 'Mai', lastName: 'Lê', targetSatScore: 780, currentSatScore: 710, studyGoal: 'Luyện đề mỗi tuần', roleId: studentRole.id },
    { id: 'seed-student-5', email: 'duc.vo@sat2ez.com', firstName: 'Đức', lastName: 'Võ', targetSatScore: 720, currentSatScore: 640, studyGoal: 'Cải thiện đại số', roleId: studentRole.id },
    { id: 'seed-admin-1', email: 'admin@sat2ez.com', firstName: 'Admin', lastName: 'SAT2EZ', targetSatScore: 800, currentSatScore: null, studyGoal: null, roleId: adminRole.id },
  ]

  for (const u of users) {
    await prisma.user.upsert({
      where: { email: u.email },
      update: { firstName: u.firstName, lastName: u.lastName, targetSatScore: u.targetSatScore, currentSatScore: u.currentSatScore, studyGoal: u.studyGoal },
      create: { ...u, password: hashedPassword, emailVerified: true },
    })
  }

  const student = await prisma.user.findUnique({ where: { email: 'student@sat2ez.com' } })
  if (!student) throw new Error('Student not found')

  const categories = [
    { id: 'seed-cat-algebra', name: 'Đại số', slug: 'algebra', description: 'Phương trình, bất phương trình và hệ phương trình', difficulty: Difficulty.MEDIUM, estimatedTime: 45, sortOrder: 1 },
    { id: 'seed-cat-advanced', name: 'Toán nâng cao', slug: 'advanced-math', description: 'Đa thức, phương trình bậc hai và hàm mũ', difficulty: Difficulty.HARD, estimatedTime: 50, sortOrder: 2 },
    { id: 'seed-cat-data', name: 'Giải quyết vấn đề & Phân tích dữ liệu', slug: 'problem-solving-data', description: 'Tỷ lệ, phần trăm và thống kê', difficulty: Difficulty.MEDIUM, estimatedTime: 40, sortOrder: 3 },
    { id: 'seed-cat-geometry', name: 'Hình học & Lượng giác', slug: 'geometry-trigonometry', description: 'Góc, tam giác, đường tròn và lượng giác', difficulty: Difficulty.HARD, estimatedTime: 55, sortOrder: 4 },
  ]

  for (const cat of categories) {
    await prisma.category.create({ data: cat })
  }

  const questionsData = [
    { id: 'seed-q-1', categoryId: 'seed-cat-algebra', content: 'Nếu $3x + 7 = 22$, giá trị của $x$ là?', knowledgeArea: 'Phương trình bậc nhất', difficulty: Difficulty.EASY, explanation: 'Trừ 7: $3x=15$, chia 3: $x=5$.', stepByStep: '1. $3x+7=22$\n2. $3x=15$\n3. $x=5$', answers: [{ content: '3', correct: false }, { content: '5', correct: true }, { content: '7', correct: false }, { content: '15', correct: false }] },
    { id: 'seed-q-2', categoryId: 'seed-cat-algebra', content: 'Giải: $2x - 5 = 11$', knowledgeArea: 'Phương trình bậc nhất', difficulty: Difficulty.EASY, explanation: '$2x=16$, $x=8$.', stepByStep: '1. $2x=16$\n2. $x=8$', answers: [{ content: '6', correct: false }, { content: '8', correct: true }, { content: '10', correct: false }, { content: '16', correct: false }] },
    { id: 'seed-q-3', categoryId: 'seed-cat-algebra', content: 'Nếu $x + y = 10$ và $x - y = 4$, giá trị $x$ là?', knowledgeArea: 'Hệ phương trình', difficulty: Difficulty.MEDIUM, explanation: 'Cộng hai PT: $2x=14$, $x=7$.', stepByStep: '1. Cộng PT: $2x=14$\n2. $x=7$', answers: [{ content: '5', correct: false }, { content: '7', correct: true }, { content: '8', correct: false }, { content: '10', correct: false }] },
    { id: 'seed-q-4', categoryId: 'seed-cat-advanced', content: 'Nghiệm của $x^2 - 5x + 6 = 0$ là?', knowledgeArea: 'Phương trình bậc hai', difficulty: Difficulty.MEDIUM, explanation: '$(x-2)(x-3)=0$, $x=2$ hoặc $x=3$.', stepByStep: '1. Phân tích: $(x-2)(x-3)=0$\n2. $x=2$ hoặc $x=3$', answers: [{ content: '2 và 3', correct: true }, { content: '1 và 6', correct: false }, { content: '-2 và -3', correct: false }, { content: '5 và 6', correct: false }] },
    { id: 'seed-q-5', categoryId: 'seed-cat-advanced', content: 'Giá trị của $2^3 \\times 2^2$?', knowledgeArea: 'Hàm mũ', difficulty: Difficulty.EASY, explanation: '$2^{3+2}=2^5=32$.', stepByStep: '1. $2^3 \\times 2^2 = 2^5$\n2. $= 32$', answers: [{ content: '16', correct: false }, { content: '32', correct: true }, { content: '64', correct: false }, { content: '128', correct: false }] },
    { id: 'seed-q-6', categoryId: 'seed-cat-data', content: 'Một mặt hàng giảm 20% từ 500.000đ. Giá sau giảm?', knowledgeArea: 'Phần trăm', difficulty: Difficulty.MEDIUM, explanation: 'Giảm 20% = còn 80%. $500.000 \\times 0.8 = 400.000$.', stepByStep: '1. Giảm 20% → còn 80%\n2. $500.000 \\times 0.8 = 400.000$', answers: [{ content: '400.000đ', correct: true }, { content: '450.000đ', correct: false }, { content: '480.000đ', correct: false }, { content: '100.000đ', correct: false }] },
    { id: 'seed-q-7', categoryId: 'seed-cat-data', content: 'Trung bình của 4, 6, 8, 10 là?', knowledgeArea: 'Thống kê', difficulty: Difficulty.EASY, explanation: '$(4+6+8+10)/4 = 28/4 = 7$.', stepByStep: '1. Tổng = 28\n2. TB = 28/4 = 7', answers: [{ content: '6', correct: false }, { content: '7', correct: true }, { content: '8', correct: false }, { content: '9', correct: false }] },
    { id: 'seed-q-8', categoryId: 'seed-cat-geometry', content: 'Tổng các góc trong tam giác là?', knowledgeArea: 'Hình học', difficulty: Difficulty.EASY, explanation: 'Tổng góc tam giác luôn bằng 180°.', stepByStep: '1. Định lý: tổng góc tam giác = 180°', answers: [{ content: '90°', correct: false }, { content: '180°', correct: true }, { content: '270°', correct: false }, { content: '360°', correct: false }] },
    { id: 'seed-q-9', categoryId: 'seed-cat-geometry', content: 'Diện tích hình tròn bán kính $r$ là?', knowledgeArea: 'Hình học', difficulty: Difficulty.MEDIUM, explanation: 'Công thức: $S = \\pi r^2$.', stepByStep: '1. Công thức diện tích hình tròn: $S=\\pi r^2$', answers: [{ content: '$\\pi r^2$', correct: true }, { content: '$2\\pi r$', correct: false }, { content: '$\\pi r$', correct: false }, { content: '$r^2$', correct: false }] },
    { id: 'seed-q-10', categoryId: 'seed-cat-algebra', content: 'Nếu $5x = 35$, thì $x$ bằng?', knowledgeArea: 'Phương trình bậc nhất', difficulty: Difficulty.EASY, explanation: '$x = 35/5 = 7$.', stepByStep: '1. $x = 35/5 = 7$', answers: [{ content: '5', correct: false }, { content: '7', correct: true }, { content: '35', correct: false }, { content: '40', correct: false }] },
  ]

  const answerIdMap: Record<string, string> = {}

  for (const q of questionsData) {
    const { answers, ...qData } = q
    await prisma.question.create({
      data: {
        ...qData,
        type: QuestionType.MULTIPLE_CHOICE,
        status: QuestionStatus.PUBLISHED,
        tags: [q.knowledgeArea],
      },
    })
    for (let i = 0; i < answers.length; i++) {
      const ans = await prisma.answer.create({
        data: {
          questionId: q.id,
          content: answers[i].content,
          isCorrect: answers[i].correct,
          sortOrder: i,
        },
      })
      if (answers[i].correct) answerIdMap[q.id] = ans.id
    }
  }

  for (const cat of categories) {
    const count = questionsData.filter((q) => q.categoryId === cat.id).length
    await prisma.category.update({ where: { id: cat.id }, data: { questionCount: count } })
  }

  const quizzes = [
    { id: 'seed-quiz-1', title: 'Đại số cơ bản', slug: 'algebra-basics', description: 'Luyện phương trình bậc nhất', categoryId: 'seed-cat-algebra', difficulty: Difficulty.EASY, estimatedTime: 15, timeLimit: 20, isMockTest: false, questionIds: ['seed-q-1', 'seed-q-2', 'seed-q-10'] },
    { id: 'seed-quiz-2', title: 'Hệ phương trình', slug: 'algebra-systems', description: 'Luyện hệ phương trình', categoryId: 'seed-cat-algebra', difficulty: Difficulty.MEDIUM, estimatedTime: 20, timeLimit: 25, isMockTest: false, questionIds: ['seed-q-3'] },
    { id: 'seed-quiz-3', title: 'Phương trình bậc hai', slug: 'quadratic-equations', description: 'Luyện PT bậc hai', categoryId: 'seed-cat-advanced', difficulty: Difficulty.MEDIUM, estimatedTime: 15, timeLimit: 20, isMockTest: false, questionIds: ['seed-q-4', 'seed-q-5'] },
    { id: 'seed-quiz-4', title: 'Phân tích dữ liệu', slug: 'data-analysis', description: 'Phần trăm và thống kê', categoryId: 'seed-cat-data', difficulty: Difficulty.MEDIUM, estimatedTime: 15, timeLimit: 20, isMockTest: false, questionIds: ['seed-q-6', 'seed-q-7'] },
    { id: 'seed-quiz-5', title: 'Hình học cơ bản', slug: 'geometry-basics', description: 'Góc và diện tích', categoryId: 'seed-cat-geometry', difficulty: Difficulty.MEDIUM, estimatedTime: 15, timeLimit: 20, isMockTest: false, questionIds: ['seed-q-8', 'seed-q-9'] },
    { id: 'seed-quiz-6', title: 'Đề thi thử SAT Toán #1', slug: 'sat-mock-1', description: 'Đề thi thử toàn diện - 5 câu', categoryId: 'seed-cat-algebra', difficulty: Difficulty.HARD, estimatedTime: 40, timeLimit: 45, isMockTest: true, questionIds: ['seed-q-1', 'seed-q-3', 'seed-q-4', 'seed-q-6', 'seed-q-8'] },
    { id: 'seed-quiz-7', title: 'Đề thi thử SAT Toán #2', slug: 'sat-mock-2', description: 'Đề thi thử toàn diện - 5 câu', categoryId: 'seed-cat-advanced', difficulty: Difficulty.HARD, estimatedTime: 40, timeLimit: 45, isMockTest: true, questionIds: ['seed-q-2', 'seed-q-5', 'seed-q-7', 'seed-q-9', 'seed-q-10'] },
  ]

  for (const quiz of quizzes) {
    const { questionIds, ...quizData } = quiz
    await prisma.quiz.create({
      data: {
        ...quizData,
        questionCount: questionIds.length,
        status: QuizStatus.PUBLISHED,
        passingScore: 60,
      },
    })
    for (let i = 0; i < questionIds.length; i++) {
      await prisma.quizQuestion.create({
        data: { quizId: quiz.id, questionId: questionIds[i], sortOrder: i },
      })
    }
  }

  // Completed attempts for demo student
  const attemptConfigs = [
    { quizId: 'seed-quiz-1', daysAgo: 7, correct: 2, total: 3, timeSpent: 720 },
    { quizId: 'seed-quiz-3', daysAgo: 5, correct: 2, total: 2, timeSpent: 600 },
    { quizId: 'seed-quiz-4', daysAgo: 3, correct: 1, total: 2, timeSpent: 480 },
    { quizId: 'seed-quiz-6', daysAgo: 1, correct: 4, total: 5, timeSpent: 2100 },
  ]

  for (let i = 0; i < attemptConfigs.length; i++) {
    const cfg = attemptConfigs[i]
    const quiz = await prisma.quiz.findUnique({ where: { id: cfg.quizId }, include: { quizQuestions: { include: { question: { include: { answers: true } } }, orderBy: { sortOrder: 'asc' } } } })
    if (!quiz) continue

    const completedAt = new Date()
    completedAt.setDate(completedAt.getDate() - cfg.daysAgo)

    const attempt = await prisma.quizAttempt.create({
      data: {
        id: `seed-attempt-${i + 1}`,
        userId: student.id,
        quizId: cfg.quizId,
        status: AttemptStatus.COMPLETED,
        startedAt: new Date(completedAt.getTime() - cfg.timeSpent * 1000),
        completedAt,
        timeSpent: cfg.timeSpent,
        currentIndex: cfg.total,
      },
    })

    let correctCount = 0
    const questions = quiz.quizQuestions.map((qq) => qq.question)

    for (let j = 0; j < questions.length; j++) {
      const q = questions[j]
      const correctAnswer = q.answers.find((a) => a.isCorrect)
      const wrongAnswer = q.answers.find((a) => !a.isCorrect)
      const isCorrect = j < cfg.correct
      if (isCorrect) correctCount++

      await prisma.userAnswer.create({
        data: {
          attemptId: attempt.id,
          questionId: q.id,
          answerId: isCorrect ? correctAnswer?.id : wrongAnswer?.id,
          isCorrect,
          timeSpent: 60,
        },
      })
    }

    const wrongCount = cfg.total - correctCount
    const skippedCount = questions.length - cfg.total
    const accuracy = (correctCount / questions.length) * 100
    const scaledScore = Math.round(400 + (correctCount / questions.length) * 400)

    await prisma.result.create({
      data: {
        attemptId: attempt.id,
        scaledScore,
        rawScore: correctCount,
        totalQuestions: questions.length,
        correctCount,
        wrongCount,
        skippedCount,
        accuracy,
        completionTime: cfg.timeSpent,
        predictedScore: scaledScore + 20,
        weakTopics: ['Phần trăm', 'Hình học'],
        strongTopics: ['Phương trình bậc nhất', 'Thống kê'],
        categoryBreakdown: { algebra: 80, geometry: 50, data: 70 },
      },
    })
  }

  // In-progress attempt for resume demo
  await prisma.quizAttempt.create({
    data: {
      id: 'seed-attempt-progress',
      userId: student.id,
      quizId: 'seed-quiz-5',
      status: AttemptStatus.IN_PROGRESS,
      currentIndex: 1,
      flaggedIds: ['seed-q-9'],
    },
  })

  // Bookmarks
  for (const qId of ['seed-q-3', 'seed-q-4', 'seed-q-6', 'seed-q-8']) {
    await prisma.bookmark.create({
      data: { userId: student.id, questionId: qId, note: 'Cần ôn lại' },
    })
  }

  // Achievements
  const achievements = [
    { title: 'Khởi đầu tốt', description: 'Hoàn thành bài luyện tập đầu tiên', icon: '🎯' },
    { title: 'Chuỗi 3 ngày', description: 'Luyện tập 3 ngày liên tiếp', icon: '🔥' },
    { title: 'Điểm 700+', description: 'Đạt điểm dự đoán trên 700', icon: '⭐' },
    { title: 'Đề thi thử', description: 'Hoàn thành đề thi thử đầu tiên', icon: '📝' },
  ]
  for (const ach of achievements) {
    await prisma.userAchievement.create({ data: { userId: student.id, ...ach } })
  }

  // Notifications
  const notifications = [
    { title: 'Chào mừng đến SAT2EZ!', message: 'Bắt đầu luyện tập ngay để đạt điểm mục tiêu.', type: NotificationType.INFO, isRead: true, link: '/practice' },
    { title: 'Đạt thành tích mới!', message: 'Bạn vừa nhận huy hiệu "Điểm 700+".', type: NotificationType.ACHIEVEMENT, isRead: false, link: '/profile' },
    { title: 'Nhắc luyện tập', message: 'Bạn chưa luyện tập hôm nay. Hãy dành 30 phút nhé!', type: NotificationType.REMINDER, isRead: false, link: '/dashboard' },
    { title: 'Kết quả đề thi thử', message: 'Xem kết quả đề SAT Toán #1 bạn vừa làm.', type: NotificationType.SUCCESS, isRead: false, link: '/history' },
    { title: 'Chủ đề mới', message: 'Chủ đề Hình học & Lượng giác đã có thêm câu hỏi.', type: NotificationType.INFO, isRead: true, link: '/categories/geometry-trigonometry' },
  ]
  for (const n of notifications) {
    await prisma.notification.create({ data: { userId: student.id, ...n } })
  }

  // Attempts for other students (leaderboard)
  const otherStudents = await prisma.user.findMany({
    where: { email: { in: ['lan.tran@sat2ez.com', 'hoang.pham@sat2ez.com', 'mai.le@sat2ez.com', 'duc.vo@sat2ez.com'] } },
  })

  const scores = [750, 690, 720, 660]
  for (let i = 0; i < otherStudents.length; i++) {
    const attempt = await prisma.quizAttempt.create({
      data: {
        userId: otherStudents[i].id,
        quizId: 'seed-quiz-6',
        status: AttemptStatus.COMPLETED,
        completedAt: new Date(),
        timeSpent: 2400,
      },
    })
    await prisma.result.create({
      data: {
        attemptId: attempt.id,
        scaledScore: scores[i],
        rawScore: Math.round(scores[i] / 80),
        totalQuestions: 5,
        correctCount: Math.round(scores[i] / 80),
        wrongCount: 5 - Math.round(scores[i] / 80),
        skippedCount: 0,
        accuracy: (scores[i] / 800) * 100,
        completionTime: 2400,
        predictedScore: scores[i],
      },
    })
  }

  // Settings
  const settings = [
    { key: 'site_name', value: 'SAT2EZ', group: 'general' },
    { key: 'max_quiz_attempts', value: '3', type: 'number', group: 'quiz' },
    { key: 'default_time_limit', value: '60', type: 'number', group: 'quiz' },
    { key: 'maintenance_mode', value: 'false', type: 'boolean', group: 'general' },
  ]
  for (const s of settings) {
    await prisma.setting.upsert({ where: { key: s.key }, update: { value: s.value }, create: s })
  }

  console.log('✅ Seed hoàn tất!')
  console.log('Học sinh: student@sat2ez.com / Password123!')
  console.log('Admin:    admin@sat2ez.com / Password123!')
  console.log(`- ${questionsData.length} câu hỏi, ${quizzes.length} bài quiz`)
  console.log('- Lịch sử, đánh dấu, thông báo, bảng xếp hạng đã sẵn sàng')
}

main()
  .catch((e) => { console.error(e); process.exit(1) })
  .finally(async () => { await prisma.$disconnect() })
