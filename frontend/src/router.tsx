import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AdminLayout } from './layouts/AdminLayout';
import { AuthLayout } from './layouts/AuthLayout';
import { ProtectedRoute } from './components/common/ProtectedRoute';

// Pages - Auth
import { LoginPage } from './pages/auth/LoginPage';

// Pages - Dashboard
import { DashboardPage } from './pages/dashboard/DashboardPage';

// Pages - Students
import { StudentsPage } from './pages/students/StudentsPage';
import { StudentDetailPage } from './pages/students/StudentDetailPage';

// Pages - Tutors
import { TutorsPage } from './pages/tutors/TutorsPage';
import { TutorDetailPage } from './pages/tutors/TutorDetailPage';

// Pages - Classes
import { ClassesPage } from './pages/classes/ClassesPage';
import { ClassDetailPage } from './pages/classes/ClassDetailPage';
import { MatchingPage } from './pages/classes/MatchingPage';

// Pages - Applications
import { ApplicationsPage } from './pages/applications/ApplicationsPage';

// Pages - Payments
import { PaymentsPage } from './pages/payments/PaymentsPage';

// Pages - Marketing
import { MarketingPage } from './pages/marketing/MarketingPage';

// Pages - Chatbot
import { ChatbotPage } from './pages/chatbot/ChatbotPage';

// Pages - Reports
import { ReportsPage } from './pages/reports/ReportsPage';

// Pages - Settings
import { SettingsPage } from './pages/settings/SettingsPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/admin/dashboard" replace />,
  },
  {
    path: '/login',
    element: <AuthLayout />,
    children: [{ path: '', element: <LoginPage /> }],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/admin',
        element: <AdminLayout />,
        children: [
      { path: 'dashboard', element: <DashboardPage /> },
      { path: 'students', element: <StudentsPage /> },
      { path: 'students/:id', element: <StudentDetailPage /> },
      { path: 'tutors', element: <TutorsPage /> },
      { path: 'tutors/:id', element: <TutorDetailPage /> },
      { path: 'classes', element: <ClassesPage /> },
      { path: 'classes/:id', element: <ClassDetailPage /> },
      { path: 'classes/:id/matching', element: <MatchingPage /> },
      { path: 'applications', element: <ApplicationsPage /> },
      { path: 'payments', element: <PaymentsPage /> },
      { path: 'marketing', element: <MarketingPage /> },
      { path: 'chatbot', element: <ChatbotPage /> },
      { path: 'reports', element: <ReportsPage /> },
          { path: 'settings', element: <SettingsPage /> },
        ],
      },
    ],
  },
]);
