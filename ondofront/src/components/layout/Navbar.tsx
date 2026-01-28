import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { clsx } from 'clsx';
import { useAuthStore } from '@/stores/authStore';
import { apiClient } from '@/api/apiClient';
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
  BookMarked,
} from 'lucide-react';
import { DiaryListModal } from '@/features/student/components/DiaryListModal';

export const Navbar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const path = location.pathname;
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isDiaryModalOpen, setIsDiaryModalOpen] = useState(false);

  // authStore에서 유저 정보 가져오기
  const { user, logout: storeLogout, currentClassId } = useAuthStore();
  // 반 이름 상태
  const [className, setClassName] = useState<string>('');

  // 로그아웃 핸들러
  const handleLogout = async () => {
    if (window.confirm('정말 로그아웃 하시겠습니까?')) {
      await storeLogout();
      navigate('/login');
    }
  };

  // 반 정보 조회
  useEffect(() => {
    const fetchClassInfo = async () => {
      try {
        const res = await apiClient.get('/classrooms');
        const classrooms = res.data?.data?.classrooms || [];
        if (classrooms.length > 0) {
          const matched = currentClassId
            ? classrooms.find((c: any) => c.id === currentClassId)
            : classrooms[0];
          setClassName(matched?.name || classrooms[0].name);
        }
      } catch (e) {
        console.error('반 정보 조회 실패:', e);
      }
    };
    fetchClassInfo();
  }, [currentClassId]);

  // 역할 및 메뉴 결정 로직
  let role = 'teacher';
  let roleLabel = 'Teacher';
  let menus: any[] = [];

  if (path.startsWith('/students')) {
    role = 'student';
    roleLabel = 'Student';
    menus = [
      { name: '하루 일지', path: '/students', icon: PenTool },
      { name: '자기소개서', path: '/students/intro', icon: UserCircle },
      {
        name: '내 일기장',
        icon: BookMarked,
        action: () => setIsDiaryModalOpen(true),
      },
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
      { name: '상담 관리', path: '/teacher/counseling', icon: MessageCircle },
      { name: '화상 상담', path: '/teacher/meeting', icon: Video },
      { name: '반 설정', path: '/teacher/settings', icon: Settings },
    ];
  }

  const renderMenuItems = (isMobile = false) =>
    menus.map((menu) => {
      let isActive = false;
      if (menu.path) {
        const mainDashboardPaths = ['/students', '/parent', '/teacher'];
        const isMainTab = mainDashboardPaths.includes(menu.path);
        if (isMainTab) {
          isActive = path === menu.path;
        } else {
          isActive = path === menu.path || path.startsWith(`${menu.path}/`);
        }
      }

      const Icon = menu.icon;
      const className = clsx(
        'flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200',
        isActive
          ? 'bg-primary-50 text-primary-600'
          : 'text-gray-500 hover:bg-gray-50 hover:text-gray-900',
        isMobile ? 'w-full text-base' : '',
      );

      const content = (
        <>
          <Icon size={18} />
          {menu.name}
        </>
      );

      if (menu.action) {
        return (
          <button
            key={menu.name}
            onClick={() => {
              menu.action();
              if (isMobile) setIsMobileMenuOpen(false);
            }}
            className={className}
          >
            {content}
          </button>
        );
      }

      return (
        <Link
          key={menu.name}
          to={menu.path}
          onClick={() => isMobile && setIsMobileMenuOpen(false)}
          className={className}
        >
          {content}
        </Link>
      );
    });

  return (
    <>
      <header className="bg-white/80 backdrop-blur-sm border-b border-gray-100 sticky top-0 z-40 h-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full">
          <div className="flex items-center justify-between h-full">
            {/* 1. 왼쪽 영역 (Logo) */}
            <div className="flex-1 flex justify-start">
              <Link
                to={role === 'student' ? '/students' : `/${role}`}
                className="flex items-center gap-2"
              >
                <span className="text-2xl font-extrabold tracking-tight text-gray-900">
                  온도<span className="text-primary-500">.</span>
                </span>
                <span
                  className={clsx(
                    'text-xs font-medium px-2 py-0.5 rounded-full',
                    role === 'student'
                      ? 'bg-yellow-100 text-yellow-700'
                      : role === 'parent'
                        ? 'bg-green-100 text-green-700'
                        : 'bg-primary-100 text-primary-600',
                  )}
                >
                  {roleLabel}
                </span>
              </Link>
            </div>

            {/* 2. 중앙 영역 (Menu) */}
            <nav className="hidden md:flex items-center justify-center gap-4">
              {renderMenuItems()}
            </nav>

            {/* 3. 오른쪽 영역 (Profile) */}
            <div className="flex-1 flex justify-end items-center gap-4">
              {/* [수정 포인트] cursor-pointer 제거: 텍스트 부분은 클릭되지 않음을 명확히 함 */}
              <div className="hidden md:flex items-center gap-3">
                <div className="text-right">
                  <p className="text-sm font-bold text-gray-900 truncate">
                    {role === 'student'
                      ? user?.name || '학생'
                      : role === 'parent'
                        ? '학부모님'
                        : `${user?.name || '선생님'} 선생님`}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    {className || ''}
                  </p>
                </div>

                {/* 아이콘 버튼에만 클릭 이벤트와 포인터 커서 적용 */}
                <button
                  onClick={handleLogout}
                  className="text-gray-400 hover:text-red-500 transition-colors p-1 rounded-full hover:bg-gray-100 cursor-pointer"
                  title="로그아웃"
                >
                  <LogOut size={18} />
                </button>
              </div>

              {/* 모바일 햄버거 버튼 */}
              <div className="md:hidden">
                <button
                  onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                  className="p-2 rounded-md text-gray-500 hover:bg-gray-100"
                >
                  {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 모바일 메뉴 (드롭다운) */}
        {isMobileMenuOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white absolute w-full left-0 shadow-lg">
            <nav className="p-4 space-y-2">{renderMenuItems(true)}</nav>

            {/* 모바일 로그아웃 버튼 (통합됨) */}
            <button
              onClick={handleLogout}
              className="w-full p-4 border-t border-gray-100 flex items-center justify-between hover:bg-gray-50 transition-colors"
            >
              <div className="text-sm font-bold text-gray-900">
                {user?.name || (role === 'student' ? '학생' : '사용자')}{' '}
                (로그아웃)
              </div>
              <LogOut size={16} className="text-gray-500" />
            </button>
          </div>
        )}
      </header>

      <DiaryListModal
        isOpen={isDiaryModalOpen}
        onClose={() => setIsDiaryModalOpen(false)}
      />
    </>
  );
};
