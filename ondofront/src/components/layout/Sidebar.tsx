import { Link, useLocation } from 'react-router-dom';
import { clsx } from 'clsx';
import {
  // 공통
  LogOut,
  // 교사
  LayoutGrid,
  Users,
  ClipboardList,
  MessageCircle,
  Bell,
  Settings,
  Video,
  // 학생
  PenTool,
  UserCircle,
  // 학부모
  CalendarDays,
  House,
} from 'lucide-react';

export const Sidebar = () => {
  const location = useLocation();
  const path = location.pathname;

  // 경로에 따라 역할과 메뉴를 결정하는 로직
  let role = 'teacher';
  let roleLabel = 'Teacher';
  let menuTitle = 'Class Menu';
  let menus = [];

  if (path.startsWith('/student')) {
    role = 'student';
    roleLabel = 'Student';
    menuTitle = 'My Story';
    menus = [
      { name: '하루 일지 쓰기', path: '/student', icon: PenTool },
      { name: '자기소개서', path: '/student/intro', icon: UserCircle },
    ];
  } else if (path.startsWith('/parent')) {
    role = 'parent';
    roleLabel = 'Parents';
    menuTitle = 'My Child';
    menus = [
      { name: '대시보드', path: '/parent', icon: House },
      // { name: '알림장 확인', path: '/parent/notices', icon: Bell },
      // { name: '상담 신청', path: '/parent/counseling', icon: MessageCircle },
      { name: '상담 일정', path: '/parent/schedule', icon: CalendarDays },
      { name: '화상 상담', path: '/parent/consulting', icon: Video },
    ];
  } else {
    // 기본값: 교사
    role = 'teacher';
    roleLabel = 'Teacher';
    menuTitle = 'Class Menu';
    menus = [
      { name: '대시보드', path: '/teacher', icon: LayoutGrid },
      { name: '학생 관리', path: '/teacher/students', icon: Users },
      { name: '관찰 및 기록', path: '/teacher/records', icon: ClipboardList },
      { name: '상담 관리', path: '/teacher/counseling', icon: MessageCircle },
      { name: '화상 상담', path: '/teacher/consulting', icon: Video },
      { name: '반 설정', path: '/teacher/settings', icon: Settings },
    ];
  }

  return (
    <aside className="w-64 bg-white border-r border-gray-100 flex flex-col h-screen sticky top-0 shadow-[4px_0_24px_rgba(0,0,0,0.02)] z-10">
      {/* 로고 영역 */}
      <div className="h-20 flex items-center px-8">
        <span className="text-2xl font-extrabold tracking-tight text-gray-900">
          온도<span className="text-primary-500">.</span>
        </span>
        <span
          className={clsx(
            'ml-2 text-xs font-medium px-2 py-0.5 rounded-full',
            role === 'student'
              ? 'bg-yellow-100 text-yellow-700'
              : role === 'parent'
                ? 'bg-green-100 text-green-700'
                : 'bg-primary-100 text-primary-600',
          )}
        >
          {roleLabel}
        </span>
      </div>

      {/* 메뉴 리스트 */}
      <nav className="flex-1 px-4 py-4 space-y-1">
        <p className="px-4 text-xs font-semibold text-gray-400 mb-4 uppercase tracking-wider">
          {menuTitle}
        </p>

        {menus.map((menu) => {
          // 정확히 일치하거나, 하위 경로일 때 활성화 (단, 루트 경로는 정확히 일치해야 함)
          const isActive =
            menu.path === path ||
            (menu.path !== `/${role}` && path.startsWith(menu.path));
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
          <div className="w-9 h-9 rounded-full bg-white border border-gray-200 flex items-center justify-center text-sm font-bold text-gray-500 shadow-sm">
            {role === 'student' ? 'S' : role === 'parent' ? 'P' : 'T'}
          </div>
          <div className="flex-1 overflow-hidden">
            <p className="text-sm font-bold text-gray-900 truncate">
              {role === 'student'
                ? '김학생'
                : role === 'parent'
                  ? '학부모님'
                  : '김싸피 선생님'}
            </p>
            <p className="text-xs text-gray-500 truncate">6학년 4반</p>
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
