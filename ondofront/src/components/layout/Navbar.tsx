import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { clsx } from 'clsx';
import {
  LogOut,
  LayoutGrid,
  Users,
  ClipboardList,
  MessageCircle,
  Settings,
  Video,
  PenTool,
  UserCircle,
  CalendarDays,
  House,
  Menu,
  X,
} from 'lucide-react';

export const Navbar = () => {
  const location = useLocation();
  const path = location.pathname;
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // 역할 및 메뉴 결정 로직 (기존과 동일)
  let role = 'teacher';
  let roleLabel = 'Teacher';
  let menus = [];

  if (path.startsWith('/student')) {
    role = 'student';
    roleLabel = 'Student';
    menus = [
      { name: '하루 일지 쓰기', path: '/student', icon: PenTool },
      { name: '자기소개서', path: '/student/intro', icon: UserCircle },
    ];
  } else if (path.startsWith('/parent')) {
    role = 'parent';
    roleLabel = 'Parents';
    menus = [
      { name: '대시보드', path: '/parent', icon: House },
      { name: '상담 일정', path: '/parent/schedule', icon: CalendarDays },
      { name: '화상 상담', path: '/parent/meeting', icon: Video },
    ];
  } else {
    role = 'teacher';
    roleLabel = 'Teacher';
    menus = [
      { name: '대시보드', path: '/teacher', icon: LayoutGrid },
      { name: '학생 관리', path: '/teacher/students', icon: Users },
      { name: '관찰 및 기록', path: '/teacher/records', icon: ClipboardList },
      { name: '상담 관리', path: '/teacher/counseling', icon: MessageCircle },
      { name: '화상 상담', path: '/teacher/meeting', icon: Video },
      { name: '반 설정', path: '/teacher/settings', icon: Settings },
    ];
  }

  const renderMenuItems = (isMobile = false) => (
    menus.map((menu) => {
      const isActive = menu.path === path || (menu.path !== `/${role}` && path.startsWith(menu.path));
      const Icon = menu.icon;
      return (
        <Link
          key={menu.path}
          to={menu.path}
          onClick={() => isMobile && setIsMobileMenuOpen(false)}
          className={clsx(
            'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 group',
            isActive
              ? 'bg-primary-50 text-primary-600'
              : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900',
            isMobile ? 'text-base' : ''
          )}
        >
          <Icon size={16} />
          {menu.name}
        </Link>
      );
    })
  );

  return (
    <header className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          {/* 왼쪽 영역: 로고 + 메뉴 */}
          <div className="flex items-center gap-8">
            {/* 로고 */}
            <Link to={`/${role}`} className="flex items-center gap-2">
              <span className="text-2xl font-extrabold tracking-tight text-gray-900">
                온도<span className="text-primary-500">.</span>
              </span>
              <span className={clsx('text-xs font-medium px-2 py-0.5 rounded-full', role === 'student' ? 'bg-yellow-100 text-yellow-700' : role === 'parent' ? 'bg-green-100 text-green-700' : 'bg-primary-100 text-primary-600')}>
                {roleLabel}
              </span>
            </Link>
            {/* 데스크탑 메뉴 */}
            <nav className="hidden md:flex items-center gap-2">
              {renderMenuItems()}
            </nav>
          </div>

          {/* 오른쪽 영역: 프로필 + 모바일 메뉴 버튼 */}
          <div className="flex items-center gap-4">
            {/* 프로필 */}
            <div className="flex items-center gap-3 cursor-pointer">
              <div className="text-right">
                <p className="text-sm font-bold text-gray-900 truncate">
                  {role === 'student' ? '김학생' : role === 'parent' ? '학부모님' : '김싸피 선생님'}
                </p>
                <p className="text-xs text-gray-500 truncate">6학년 4반</p>
              </div>
              <button className="text-gray-400 hover:text-red-500 transition-colors"><LogOut size={18} /></button>
            </div>
            {/* 모바일 햄버거 버튼 */}
            <div className="md:hidden">
              <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 rounded-md text-gray-500 hover:bg-gray-100">
                {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* 모바일 메뉴 (드롭다운) */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-gray-100">
          <nav className="p-4 space-y-2">
            {renderMenuItems(true)}
          </nav>
        </div>
      )}
    </header>
  );
};
