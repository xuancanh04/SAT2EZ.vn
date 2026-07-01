import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ProtectedRoute, GuestRoute } from '@/routes/ProtectedRoute'
import { Skeleton } from '@/components/ui/skeleton'

const AuthLayout = lazy(() => import('@/layouts/AuthLayout'))
const AppLayout = lazy(() => import('@/layouts/AppLayout'))
const LandingPage = lazy(() => import('@/pages/landing/LandingPage'))
const ForgotPasswordPage = lazy(() => import('@/pages/auth/ForgotPasswordPage'))
const ResetPasswordPage = lazy(() => import('@/pages/auth/ResetPasswordPage'))
const DashboardPage = lazy(() => import('@/pages/dashboard/DashboardPage'))
const CategoriesPage = lazy(() => import('@/pages/categories/CategoriesPage'))
const CategoryDetailPage = lazy(() => import('@/pages/categories/CategoryDetailPage'))
const PracticePage = lazy(() => import('@/pages/practice/PracticePage'))
const MockTestsPage = lazy(() => import('@/pages/mock-tests/MockTestsPage'))
const QuizPlayerPage = lazy(() => import('@/pages/quiz/QuizPlayerPage'))
const ResultsPage = lazy(() => import('@/pages/results/ResultsPage'))
const ReviewPage = lazy(() => import('@/pages/review/ReviewPage'))
const BookmarksPage = lazy(() => import('@/pages/bookmarks/BookmarksPage'))
const HistoryPage = lazy(() => import('@/pages/history/HistoryPage'))
const AnalyticsPage = lazy(() => import('@/pages/analytics/AnalyticsPage'))
const LeaderboardPage = lazy(() => import('@/pages/leaderboard/LeaderboardPage'))
const ProfilePage = lazy(() => import('@/pages/profile/ProfilePage'))
const NotificationsPage = lazy(() => import('@/pages/notifications/NotificationsPage'))
const SettingsPage = lazy(() => import('@/pages/settings/SettingsPage'))
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboardPage'))
const AdminUsersPage = lazy(() => import('@/pages/admin/AdminUsersPage'))
const AdminQuizzesPage = lazy(() => import('@/pages/admin/AdminQuizzesPage'))
const AdminCategoriesPage = lazy(() => import('@/pages/admin/AdminCategoriesPage'))
const AdminQuestionsPage = lazy(() => import('@/pages/admin/AdminQuestionsPage'))
const AdminQuestionEditorPage = lazy(() => import('@/pages/admin/AdminQuestionEditorPage'))
const AdminQuizEditorPage = lazy(() => import('@/pages/admin/AdminQuizEditorPage'))
const AdminAttemptsPage = lazy(() => import('@/pages/admin/AdminAttemptsPage'))
const AdminSettingsPage = lazy(() => import('@/pages/admin/AdminSettingsPage'))
const AdminLayout = lazy(() => import('@/layouts/AdminLayout'))
const NotFoundPage = lazy(() => import('@/pages/NotFoundPage'))

function PageLoader() {
  return (
    <div className="flex min-h-[50vh] items-center justify-center p-8">
      <div className="w-full max-w-md space-y-4">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
        <Skeleton className="h-32 w-full" />
      </div>
    </div>
  )
}

function withSuspense(element: ReactNode) {
  return <Suspense fallback={<PageLoader />}>{element}</Suspense>
}

export const router = createBrowserRouter([
  {
    element: <GuestRoute />,
    children: [
      { path: '/', element: withSuspense(<LandingPage />) },
      { path: '/login', element: <Navigate to="/?auth=login" replace /> },
      { path: '/register', element: <Navigate to="/?auth=register" replace /> },
      {
        element: withSuspense(<AuthLayout />),
        children: [
          { path: '/forgot-password', element: withSuspense(<ForgotPasswordPage />) },
          { path: '/reset-password', element: withSuspense(<ResetPasswordPage />) },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={['STUDENT']} />,
    children: [
      {
        element: withSuspense(<AppLayout />),
        children: [
          { path: '/dashboard', element: withSuspense(<DashboardPage />) },
          { path: '/categories', element: withSuspense(<CategoriesPage />) },
          { path: '/categories/:slug', element: withSuspense(<CategoryDetailPage />) },
          { path: '/practice', element: withSuspense(<PracticePage />) },
          { path: '/mock-tests', element: withSuspense(<MockTestsPage />) },
          { path: '/quiz/:slug', element: withSuspense(<QuizPlayerPage />) },
          { path: '/results/:attemptId', element: withSuspense(<ResultsPage />) },
          { path: '/review/:attemptId', element: withSuspense(<ReviewPage />) },
          { path: '/bookmarks', element: withSuspense(<BookmarksPage />) },
          { path: '/history', element: withSuspense(<HistoryPage />) },
          { path: '/analytics', element: withSuspense(<AnalyticsPage />) },
          { path: '/leaderboard', element: withSuspense(<LeaderboardPage />) },
          { path: '/profile', element: withSuspense(<ProfilePage />) },
          { path: '/notifications', element: withSuspense(<NotificationsPage />) },
          { path: '/settings', element: withSuspense(<SettingsPage />) },
        ],
      },
    ],
  },
  {
    element: <ProtectedRoute allowedRoles={['ADMIN']} />,
    children: [
      {
        element: withSuspense(<AdminLayout />),
        children: [
          { path: '/admin', element: withSuspense(<AdminDashboardPage />) },
          { path: '/admin/users', element: withSuspense(<AdminUsersPage />) },
          { path: '/admin/categories', element: withSuspense(<AdminCategoriesPage />) },
          { path: '/admin/questions', element: withSuspense(<AdminQuestionsPage />) },
          { path: '/admin/questions/new', element: withSuspense(<AdminQuestionEditorPage />) },
          { path: '/admin/questions/:id/edit', element: withSuspense(<AdminQuestionEditorPage />) },
          { path: '/admin/quizzes', element: withSuspense(<AdminQuizzesPage />) },
          { path: '/admin/quizzes/new', element: withSuspense(<AdminQuizEditorPage />) },
          { path: '/admin/quizzes/:id', element: withSuspense(<AdminQuizEditorPage />) },
          { path: '/admin/attempts', element: withSuspense(<AdminAttemptsPage />) },
          { path: '/admin/settings', element: withSuspense(<AdminSettingsPage />) },
        ],
      },
    ],
  },
  {
    path: '*',
    element: withSuspense(<NotFoundPage />),
  },
])
