import { Link, useLocation } from 'react-router-dom';
import { clsx } from 'clsx';
import {
  LayoutGrid,
  Users,
  ClipboardList,
  MessageCircle,
  Bell,
  Settings,
  LogOut,
} from 'lucide-react';

export const Sidebar = () => {
  const location = useLocation();

  // 교사 전용 메뉴 리스트
  const menus = [
    { name: '대시보드', path: '/teacher', icon: LayoutGrid },
    { name: '우리 반 학생', path: '/teacher/students', icon: Users },
    { name: '관찰 및 기록', path: '/teacher/records', icon: ClipboardList },
    { name: '상담 관리', path: '/teacher/counseling', icon: MessageCircle },
    { name: '설정', path: '/teacher/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-100 flex flex-col h-screen sticky top-0 shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10">
      {/* 로고 영역 */}
      <div className="h-20 flex items-center px-8">
        <span className="text-2xl font-extrabold tracking-tight text-gray-900">
          온도<span className="text-primary-500">.</span>
        </span>
        <span className="ml-2 text-xs font-medium bg-primary-100 text-primary-600 px-2 py-0.5 rounded-full">
          Teacher
        </span>
      </div>

      {/* 메뉴 리스트 */}
      <nav className="flex-1 px-4 py-4 space-y-1">
        <p className="px-4 text-xs font-semibold text-gray-400 mb-4 uppercase tracking-wider">
          Class Menu
        </p>

        {menus.map((menu) => {
          const isActive = location.pathname === menu.path;
          const Icon = menu.icon;

          return (
            <Link
              key={menu.path}
              to={menu.path}
              className={clsx(
                'flex items-center gap-3 px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-200 group',
                isActive
                  ? 'bg-primary-50 text-primary-600 shadow-sm'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900',
              )}
            >
              <Icon
                size={20}
                className={clsx(
                  'transition-colors',
                  isActive
                    ? 'text-primary-500'
                    : 'text-gray-400 group-hover:text-gray-600',
                )}
              />
              {menu.name}
            </Link>
          );
        })}
      </nav>

      {/* 하단 프로필 */}
      <div className="p-4 border-t border-gray-50">
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-gray-50/50 hover:bg-gray-100 transition-colors cursor-pointer">
          <div className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center text-sm font-bold text-primary-600 shadow-sm">
            T
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-bold text-gray-900 truncate">
              김싸피 선생님
            </p>
            <p className="text-xs text-gray-500 truncate">4학년 6반</p>
          </div>
          <LogOut
            size={16}
            className="text-gray-400 hover:text-red-500 transition-colors"
          />
        </div>
      </div>
    </aside>
  );
};
