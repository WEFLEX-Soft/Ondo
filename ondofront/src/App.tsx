import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from '@/features/auth/LoginPage';
import SignupPage from '@/features/auth/SignupPage';
import MeetingPage from '@/features/meeting/pages/MeetingPage';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import TeacherDashboard from '@/features/teacher/TeacherDashboard';
import StudentDashboard from '@/features/student/StudentDashboard';
import ParentDashboard from '@/features/parent/ParentDashboard';
import StudentManagementPage from '@/features/teacher/pages/StudentManagementPage';
import ProtectedRoute from './components/auth/ProtectedRoute';
import { ToastContainer } from '@/components/common/Toast';
import RoleProtectedRoute from './components/auth/RoleProtectedRoute';
import { useAuthStore } from '@/stores/authStore';

function App() {
  const { isAuthenticated, user } = useAuthStore();

  const getHomeRoute = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'teacher':
        return '/teacher';
      case 'student':
        return '/students';
      case 'parent':
        return '/parent';
      default:
        return '/main';
    }
  };

  return (
    <>
      <ToastContainer />
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to={getHomeRoute()} replace />
            ) : (
              <LoginPage />
            )
          }
        />
        <Route
          path="/signup"
          element={
            isAuthenticated ? (
              <Navigate to={getHomeRoute()} replace />
            ) : (
              <SignupPage />
            )
          }
        />
        <Route
          path="/"
          element={
            <Navigate
              to={isAuthenticated ? getHomeRoute() : '/login'}
              replace
            />
          }
        />

        {/* Protected Routes (로그인 필요) */}
        <Route element={<ProtectedRoute />}>
          {/* 공통 페이지 (필요 시) */}
          {/* <Route path="/main" element={<MainPage />} /> */}

          {/* 교사 전용 라우트 */}
          <Route element={<RoleProtectedRoute allowedRoles={['teacher']} />}>
            <Route path="/teacher" element={<DashboardLayout />}>
              <Route index element={<TeacherDashboard />} />
              <Route path="students" element={<StudentManagementPage />} />
              <Route path="meeting" element={<MeetingPage />} />
            </Route>
          </Route>

          {/* 학생 전용 라우트 */}
          <Route element={<RoleProtectedRoute allowedRoles={['student']} />}>
            <Route path="/students" element={<DashboardLayout />}>
              <Route index element={<StudentDashboard />} />
            </Route>
          </Route>

          {/* 학부모 전용 라우트 */}
          <Route element={<RoleProtectedRoute allowedRoles={['parent']} />}>
            <Route path="/parent" element={<DashboardLayout />}>
              <Route index element={<ParentDashboard />} />
              <Route path="meeting" element={<MeetingPage />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </>
  );
}

export default App;
