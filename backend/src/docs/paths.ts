/**
 * @openapi
 * /health:
 *   get:
 *     tags: [System]
 *     summary: Kiểm tra trạng thái server
 *     description: Endpoint health check, không cần xác thực
 *     responses:
 *       200:
 *         description: Server đang hoạt động
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: ok
 *                 timestamp:
 *                   type: string
 *                   format: date-time
 *
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Đăng ký tài khoản mới
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *     responses:
 *       201:
 *         description: Đăng ký thành công
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       409:
 *         description: Email đã tồn tại
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Đăng nhập
 *     description: Trả về access token và refresh token. Dùng access token trong header Authorization.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: Đăng nhập thành công
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthResponse'
 *       401:
 *         description: Sai email hoặc mật khẩu
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *
 * /api/auth/logout:
 *   post:
 *     tags: [Auth]
 *     summary: Đăng xuất
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Đăng xuất thành công
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *       401:
 *         description: Chưa xác thực
 *
 * /api/auth/refresh:
 *   post:
 *     tags: [Auth]
 *     summary: Làm mới access token
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RefreshTokenRequest'
 *     responses:
 *       200:
 *         description: Token mới
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthTokens'
 *       401:
 *         description: Refresh token không hợp lệ
 *
 * /api/auth/forgot-password:
 *   post:
 *     tags: [Auth]
 *     summary: Quên mật khẩu
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ForgotPasswordRequest'
 *     responses:
 *       200:
 *         description: Email reset đã được gửi (nếu tồn tại)
 *
 * /api/auth/reset-password:
 *   post:
 *     tags: [Auth]
 *     summary: Đặt lại mật khẩu
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ResetPasswordRequest'
 *     responses:
 *       200:
 *         description: Đặt lại mật khẩu thành công
 *       400:
 *         description: Token không hợp lệ hoặc hết hạn
 *
 * /api/auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Lấy thông tin người dùng hiện tại
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Thông tin user
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/User'
 *       401:
 *         description: Chưa xác thực
 *
 * /api/categories:
 *   get:
 *     tags: [Categories]
 *     summary: Danh sách chủ đề
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Danh sách categories
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Category'
 *
 * /api/categories/stats/{id}:
 *   get:
 *     tags: [Categories]
 *     summary: Thống kê theo chủ đề
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID category
 *     responses:
 *       200:
 *         description: Thống kê chủ đề
 *       404:
 *         description: Không tìm thấy
 *
 * /api/categories/{slug}:
 *   get:
 *     tags: [Categories]
 *     summary: Chi tiết chủ đề theo slug
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         example: algebra
 *     responses:
 *       200:
 *         description: Chi tiết category kèm quiz liên quan
 *       404:
 *         description: Không tìm thấy
 *
 * /api/quizzes:
 *   get:
 *     tags: [Quizzes]
 *     summary: Danh sách bài luyện tập / mock test
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [PRACTICE, MOCK_TEST, TOPIC]
 *       - in: query
 *         name: categoryId
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Danh sách quiz
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Quiz'
 *
 * /api/quizzes/{slug}:
 *   get:
 *     tags: [Quizzes]
 *     summary: Chi tiết bài luyện tập
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: slug
 *         required: true
 *         schema:
 *           type: string
 *         example: algebra-basics
 *     responses:
 *       200:
 *         description: Chi tiết quiz
 *       404:
 *         description: Không tìm thấy
 *
 * /api/attempts/start:
 *   post:
 *     tags: [Attempts]
 *     summary: Bắt đầu làm bài
 *     description: Tạo attempt mới hoặc tiếp tục attempt đang IN_PROGRESS
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/StartAttemptRequest'
 *     responses:
 *       200:
 *         description: Attempt với danh sách câu hỏi
 *       404:
 *         description: Quiz không tồn tại
 *
 * /api/attempts/{id}/answer:
 *   patch:
 *     tags: [Attempts]
 *     summary: Lưu đáp án câu hỏi
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID attempt
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/SaveAnswerRequest'
 *     responses:
 *       200:
 *         description: Đáp án đã lưu
 *       404:
 *         description: Attempt hoặc câu hỏi không tồn tại
 *
 * /api/attempts/{id}/submit:
 *   post:
 *     tags: [Attempts]
 *     summary: Nộp bài
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Kết quả sau khi nộp bài
 *       404:
 *         description: Attempt không tồn tại
 *
 * /api/attempts/history:
 *   get:
 *     tags: [Attempts]
 *     summary: Lịch sử làm bài
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *     responses:
 *       200:
 *         description: Danh sách attempt có phân trang
 *
 * /api/attempts/{id}/result:
 *   get:
 *     tags: [Attempts]
 *     summary: Kết quả bài làm
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Điểm số và thống kê
 *       404:
 *         description: Không tìm thấy
 *
 * /api/attempts/{id}/review:
 *   get:
 *     tags: [Attempts]
 *     summary: Xem lại bài làm
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Chi tiết từng câu với đáp án đúng/sai
 *       404:
 *         description: Không tìm thấy
 *
 * /api/dashboard/stats:
 *   get:
 *     tags: [Dashboard]
 *     summary: Thống kê dashboard
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Tổng quan tiến độ học tập
 *
 * /api/analytics:
 *   get:
 *     tags: [Analytics]
 *     summary: Phân tích học tập
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Biểu đồ và thống kê theo thời gian
 *
 * /api/bookmarks:
 *   get:
 *     tags: [Bookmarks]
 *     summary: Danh sách câu hỏi đã đánh dấu
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Danh sách bookmark
 *
 * /api/bookmarks/toggle:
 *   post:
 *     tags: [Bookmarks]
 *     summary: Bật/tắt bookmark câu hỏi
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BookmarkToggleRequest'
 *     responses:
 *       200:
 *         description: Trạng thái bookmark sau khi toggle
 *
 * /api/notifications:
 *   get:
 *     tags: [Notifications]
 *     summary: Danh sách thông báo
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Danh sách notification
 *
 * /api/notifications/unread-count:
 *   get:
 *     tags: [Notifications]
 *     summary: Số thông báo chưa đọc
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Số lượng chưa đọc
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 count:
 *                   type: integer
 *
 * /api/notifications/read-all:
 *   patch:
 *     tags: [Notifications]
 *     summary: Đánh dấu tất cả đã đọc
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Đã cập nhật
 *
 * /api/notifications/{id}/read:
 *   patch:
 *     tags: [Notifications]
 *     summary: Đánh dấu một thông báo đã đọc
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Đã cập nhật
 *       404:
 *         description: Không tìm thấy
 *
 * /api/leaderboard:
 *   get:
 *     tags: [Leaderboard]
 *     summary: Bảng xếp hạng
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Top học viên theo điểm
 */

export {}
