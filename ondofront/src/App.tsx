import { Routes, Route, Navigate, Link } from 'react-router-dom';
import LoginPage from '@/features/auth/LoginPage';
import SignupPage from '@/features/auth/SignupPage';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import TeacherDashboard from '@/features/teacher/TeacherDashboard';

// 메인 대시보드 (반 선택 화면으로 변경)
// 로그인 후 처음 만나는 곳: 내가 속한 반을 선택합니다.
const MainSelection = () => (
  <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
    <div className="text-center space-y-4 mb-10">
      <h1 className="text-3xl font-bold text-gray-900">
        반가워요, 김싸피 선생님! 👋
      </h1>
      <p className="text-gray-500">입장하실 반을 선택해주세요.</p>
    </div>

    {/* 반 선택 카드 리스트 */}
    <div className="grid grid-cols-1 gap-4 w-full max-w-md">
      {/* 반 카드 (클릭 시 교사 대시보드로 이동) */}
      <Link
        to="/teacher"
        className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 hover:border-primary-500 hover:shadow-md transition-all flex items-center justify-between group"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-2xl">
            🏫
          </div>
          <div className="text-left">
            <h3 className="font-bold text-lg text-gray-900 group-hover:text-primary-600 transition-colors">
              4학년 6반
            </h3>
            <p className="text-sm text-gray-500">2026학년도 (24명)</p>
          </div>
        </div>
        <div className="px-3 py-1 bg-gray-100 rounded-full text-xs font-medium text-gray-600">
          교사
        </div>
      </Link>

      {/* (예시) 다른 반이 있다면 여기에 추가 */}
    </div>
  </div>
);

function App() {
  return (
    <Routes>
      {/* 1. 기본 경로 접속 시 로그인으로 이동 */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* 2. 인증 관련 페이지 */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      {/* 3. 메인 페이지 (반 선택 화면) */}
      <Route path="/main" element={<MainSelection />} />

      {/* 4. 교사 대시보드 */}
      {/* DashboardLayout 안에 Outlet으로 TeacherDashboard가 들어갑니다 */}
      <Route path="/teacher" element={<DashboardLayout />}>
        <Route index element={<TeacherDashboard />} />

        {/* 사이드바 메뉴 클릭 시 이동할 경로들 (아직 페이지가 없으니 임시 텍스트) */}
        <Route
          path="students"
          element={<div className="p-8">👨‍🎓 학생 관리 페이지 준비중</div>}
        />
        <Route
          path="records"
          element={<div className="p-8">📝 관찰 기록 페이지 준비중</div>}
        />
        <Route
          path="counseling"
          element={<div className="p-8">💬 상담 관리 페이지 준비중</div>}
        />
        <Route
          path="notices"
          element={<div className="p-8">📢 알림장 페이지 준비중</div>}
        />
        <Route
          path="settings"
          element={<div className="p-8">⚙️ 설정 페이지 준비중</div>}
        />
      </Route>
    </Routes>
  );
}

export default App;
