import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';

export const DashboardLayout = () => {
  return (
    <div className="flex min-h-screen bg-gray-50 font-sans">
      {/* 1. 왼쪽 사이드바 */}
      <Sidebar />

      {/* 2. 오른쪽 메인 콘텐츠 영역 */}
      <main className="flex-1 p-8 overflow-y-auto h-screen">
        <div className="max-w-7xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500">
          {/* Outlet: 여기에 각각의 대시보드 페이지가 들어옴 */}
          <Outlet />
        </div>
      </main>
    </div>
  );
};
