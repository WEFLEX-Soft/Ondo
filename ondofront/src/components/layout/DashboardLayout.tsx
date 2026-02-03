import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { useUiStore } from '@/stores/uiStore';

export const DashboardLayout = () => {
  const { pageBgClass } = useUiStore();

  return (
    <div className={`min-h-screen ${pageBgClass} font-sans flex flex-col transition-colors duration-500`}>
      {/* 1. 상단 네비게이션 바 */}
      <Navbar />

      {/* 2. 메인 콘텐츠 영역 (상하 패딩 제거) */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Outlet: 여기에 각각의 대시보드 페이지가 들어옴 */}
        <Outlet />
      </main>
    </div>
  );
};