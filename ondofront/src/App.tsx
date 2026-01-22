import { Routes, Route, Navigate, Link } from 'react-router-dom';
import LoginPage from '@/features/auth/LoginPage';
import SignupPage from '@/features/auth/SignupPage';
import ConsultingPage from '@/features/consulting/pages/ConsultingPage';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import TeacherDashboard from '@/features/teacher/TeacherDashboard';
import StudentDashboard from '@/features/student/StudentDashboard';
import ParentDashboard from '@/features/parent/ParentDashboard';
import StudentManagementPage from '@/features/teacher/pages/StudentManagementPage';
import ObservationRecordPage from '@/features/teacher/pages/ObservationRecordPage';

const MainSelection = () => (
  <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
    <div className="text-center space-y-4 mb-10">
      <h1 className="text-3xl font-bold text-gray-900">반가워요! 👋</h1>
      <p className="text-gray-500">로그인할 역할을 선택해주세요. (테스트용)</p>
    </div>

    <div className="grid grid-cols-1 gap-4 w-full max-w-md">
      {/* 교사 입장 */}
      <Link
        to="/teacher"
        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 hover:border-primary-500 transition-all flex items-center justify-between group"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-2xl">
            👩‍🏫
          </div>
          <div className="text-left">
            <h3 className="font-bold text-lg text-gray-900 group-hover:text-primary-600">
              6학년 4반 (교사)
            </h3>
            <p className="text-sm text-gray-500">대시보드 입장</p>
          </div>
        </div>
      </Link>

      {/* 학생 입장 */}
      <Link
        to="/student"
        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 hover:border-yellow-500 transition-all flex items-center justify-between group"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-yellow-100 text-yellow-600 rounded-full flex items-center justify-center text-2xl">
            🐣
          </div>
          <div className="text-left">
            <h3 className="font-bold text-lg text-gray-900 group-hover:text-yellow-600">
              김싸피 (학생)
            </h3>
            <p className="text-sm text-gray-500">오늘 하루 기록하기</p>
          </div>
        </div>
      </Link>

      {/* 학부모 입장 */}
      <Link
        to="/parent"
        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 hover:border-green-500 transition-all flex items-center justify-between group"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-2xl">
            👨‍👩‍👧‍👦
          </div>
          <div className="text-left">
            <h3 className="font-bold text-lg text-gray-900 group-hover:text-green-600">
              학부모님
            </h3>
            <p className="text-sm text-gray-500">자녀 생활 보기</p>
          </div>
        </div>
      </Link>
    </div>
  </div>
);

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/main" element={<MainSelection />} />

      {/* 교사 */}
      <Route path="/teacher" element={<DashboardLayout />}>
        <Route index element={<TeacherDashboard />} />
        <Route path="students" element={<StudentManagementPage />} />
        <Route path="records" element={<ObservationRecordPage />} />
        <Route path="counseling" element={<div>상담 관리 페이지</div>} />
        <Route path="settings" element={<div>반 설정 페이지</div>} />
        <Route path="consulting" element={<ConsultingPage />} />
      </Route>

      {/* 학생 */}
      <Route path="/student" element={<DashboardLayout />}>
        <Route index element={<StudentDashboard />} />
        <Route path="intro" element={<div>자기소개서 페이지</div>} />
      </Route>

      {/* 학부모 */}
      <Route path="/parent" element={<DashboardLayout />}>
        <Route index element={<ParentDashboard />} />
        <Route path="notices" element={<div>알림장 페이지</div>} />
        <Route path="counseling" element={<div>상담 신청 페이지</div>} />
        <Route path="schedule" element={<div>일정/식단 페이지</div>} />
        <Route path="consulting" element={<ConsultingPage />} />
      </Route>
    </Routes>
  );
}

export default App;
