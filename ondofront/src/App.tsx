import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from '@/features/auth/LoginPage';
import SignupPage from '@/features/auth/SignupPage';
import MeetingPage from '@/features/meeting/pages/MeetingPage';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import TeacherDashboard from '@/features/teacher/TeacherDashboard';
import StudentDashboard from '@/features/student/StudentDashboard';
import ParentDashboard from '@/features/parent/ParentDashboard';
import StudentManagementPage from '@/features/teacher/pages/StudentManagementPage';
import ObservationRecordPage from '@/features/teacher/pages/ObservationRecordPage';
import ClassSettingsPage from '@/features/teacher/pages/ClassSettingsPage';
import MainPage from '@/pages/MainPage';
import StudentIntro from './features/student/pages/StudentIntro';
import ProtectedRoute from './components/auth/ProtectedRoute'; // 1. ProtectedRoute 임포트

function App() {
  return (
    // 2. 라우트 구조 변경
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/main" element={<MainPage />} />
        
        {/* 교사 */}
        <Route path="/teacher" element={<DashboardLayout />}>
          <Route index element={<TeacherDashboard />} />
          <Route path="students" element={<StudentManagementPage />} />
          <Route path="records" element={<ObservationRecordPage />} />
          <Route path="counseling" element={<div>상담 관리 페이지</div>} />
          <Route path="settings" element={<ClassSettingsPage />} />
          <Route path="meeting" element={<MeetingPage />} />
        </Route>

        {/* 학생 */}
        <Route path="/students" element={<DashboardLayout />}>
          <Route index element={<StudentDashboard />} />
          <Route path="intro" element={<StudentIntro />} />
        </Route>

        {/* 학부모 */}
        <Route path="/parent" element={<DashboardLayout />}>
          <Route index element={<ParentDashboard />} />
          <Route path="notices" element={<div>알림장 페이지</div>} />
          <Route path="counseling" element={<div>상담 신청 페이지</div>} />
          <Route path="schedule" element={<div>일정/식단 페이지</div>} />
          <Route path="meeting" element={<MeetingPage />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
