import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from '@/features/auth/LoginPage';
import SignupPage from '@/features/auth/SignupPage';
import ConsultingPage from '@/features/consulting/pages/ConsultingPage';

// 메인 대시보드
const MainDashboard = () => (
  <div className="p-10 text-xl space-y-4">
    <h1 className="text-3xl font-bold text-primary-600">
      온도(Ondo) 메인 화면 🌡️
    </h1>
    <p className="text-gray-600">
      이곳은 교사, 학부모, 학생 모두가 접속하는 메인 페이지입니다.
      <br />
      로그인한 사용자의 역할(Role)에 따라 다른 메뉴가 보일 예정입니다.
    </p>
  </div>
);

function App() {
  return (
    <Routes>
      {/* 기본 경로 접속 시 로그인으로 이동 */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* 인증 관련 페이지 */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      {/* 메인 페이지 (공통 경로) */}
      <Route path="/main" element={<MainDashboard />} />

      {/* 화상 상담 페이지 경로 추가 */}
      <Route path="/consulting" element={<ConsultingPage />} />
    </Routes>
  );
}

export default App;
