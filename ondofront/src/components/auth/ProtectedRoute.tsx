import { Navigate, Outlet } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';

const ProtectedRoute = () => {
  const { isAuthenticated } = useAuthStore();

  // Zustand 스토어의 상태가 초기화되는 순간을 기다리기 위해
  // accessToken의 존재 여부도 함께 확인하는 것이 더 안정적일 수 있습니다.
  // const { isAuthenticated, accessToken } = useAuthStore.getState();
  // 위와 같이 persist된 스토어의 상태를 직접 읽어올 수도 있습니다.

  if (!isAuthenticated) {
    // 사용자가 로그인하지 않았다면 로그인 페이지로 리디렉션합니다.
    // 사용자가 원래 가려던 경로를 state로 전달하여 로그인 후 해당 경로로 이동시킬 수 있습니다.
    return <Navigate to="/login" replace />;
  }

  // 사용자가 로그인했다면 요청한 경로의 컴포넌트를 렌더링합니다.
  return <Outlet />;
};

export default ProtectedRoute;
