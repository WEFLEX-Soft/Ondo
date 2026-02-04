import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';

interface RoleProtectedRouteProps {
  allowedRoles: ('teacher' | 'parent' | 'student')[];
}

const RoleProtectedRoute = ({ allowedRoles }: RoleProtectedRouteProps) => {
  const { user, isAuthenticated } = useAuthStore();

  // 1. 로그인 안 된 경우 (ProtectedRoute가 있어서 도달하기 힘들지만 안전장치)
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // 2. 현재 유저의 역할이 허용된 역할 목록에 없는 경우
  if (!allowedRoles.includes(user.role)) {
    // 권한이 없으면 본인의 역할에 맞는 메인 페이지로 강제 이동
    switch (user.role) {
      case 'teacher':
        return <Navigate to="/teacher" replace />;
      case 'parent':
        return <Navigate to="/parent" replace />;
      case 'student':
        return <Navigate to="/students" replace />;
      default:
        return <Navigate to="/login" replace />;
    }
  }

  // 3. 권한이 있으면 그대로 페이지 렌더링
  return <Outlet />;
};

export default RoleProtectedRoute;
