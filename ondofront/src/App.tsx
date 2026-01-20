import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from '@/features/auth/LoginPage';

// 임시 컴포넌트
const SignupPage = () => (
  <div className="p-10 text-xl">📝 회원가입 페이지 (개발 예정)</div>
);
const TeacherDashboard = () => (
  <div className="p-10 text-xl">👨‍🏫 선생님 메인 화면</div>
);

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* 인증 관련 */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />

      {/* 메인 */}
      <Route path="/teacher" element={<TeacherDashboard />} />
    </Routes>
  );
}

export default App;
