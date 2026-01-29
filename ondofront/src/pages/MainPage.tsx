import { useState, useEffect } from 'react';
import { useAuthStore } from '@/stores/authStore';
import { apiClient } from '@/api/apiClient';
import WorkspaceCard from '@/components/workspace/WorkspaceCard';
import CreateClassCard from '@/features/teacher/components/CreateClassCard';
import FindChildCard from '@/features/parent/components/FindChildCard';
import { Loader, ServerCrash } from 'lucide-react';

// 백엔드 API 응답과 일치하는 타입
interface Classroom {
  id: number;
  name: string;
  year: number;
  description: string;
  teacher: {
    id: number;
    username: string;
  };
  myRole: string; // "TEACHER", "PARENT", "STUDENT"
}

// 백엔드 역할을 프론트엔드 역할로 매핑하는 헬퍼 함수
const mapBackendRoleToFrontend = (
  backendRole: string,
): 'teacher' | 'parent' | 'student' => {
  switch (backendRole) {
    case 'ROLE_TEACHER':
    case 'ROLE_ADMIN':
      return 'teacher';
    case 'ROLE_STUDENT':
      return 'student';
    case 'ROLE_PARENT':
      return 'parent';
    default:
      console.warn('Backend API로부터 예상치 못한 글로벌 역할 수신:', backendRole);
      return 'student';
  }
};

const MainPage = () => {
  const { user } = useAuthStore();
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [globalRole, setGlobalRole] = useState<'teacher' | 'parent' | 'student' | null>(null);

  // user 객체가 로드되기 전까지 로딩 화면 표시
  if (!user) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <Loader className="animate-spin text-primary-500" size={48} />
      </div>
    );
  }

  useEffect(() => {
    const fetchInitialData = async () => {
      setIsLoading(true);
      try {
        const response = await apiClient.get('/classrooms');
        const apiData = response.data?.data;
        const fetchedClassrooms = apiData?.classrooms || [];
        const fetchedRole = apiData?.role;

        setClassrooms(fetchedClassrooms);

        if (fetchedRole) {
          setGlobalRole(mapBackendRoleToFrontend(fetchedRole));
        } else {
          setGlobalRole(user.role);
        }
      } catch (err) {
        console.error("데이터 조회 실패:", err);
        setError("워크스페이스 정보를 불러오는 데 실패했습니다.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialData();
  }, [user]);

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex items-center justify-center gap-2 text-gray-500 py-20">
          <Loader className="animate-spin" /> 정보를 불러오는 중...
        </div>
      );
    }
    if (error) {
      return <div className="text-center text-red-500 py-20">{error}</div>;
    }
    if (!globalRole) {
      return <div className="flex items-center justify-center gap-2 text-gray-500 py-20"><Loader className="animate-spin" /> 역할 정보를 확인하는 중...</div>;
    }

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 w-full justify-center">
        {classrooms.map((room) => (
          <WorkspaceCard key={room.id} workspace={{...room, role: globalRole}} />
        ))}
        {/* 교사일 경우 '새 반 생성' 카드를 표시 */}
        {globalRole === 'teacher' && <CreateClassCard />}
        {/* 학부모일 경우 '자녀 추가' 카드를 표시 */}
        {globalRole === 'parent' && <FindChildCard />}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center p-6 sm:p-10">
      <div className="w-full max-w-6xl">
        <header className="mb-12 text-center">
          <h1 className="text-4xl font-extrabold text-gray-800">
            {user.name}님, 안녕하세요!
          </h1>
          <p className="mt-3 text-lg text-gray-500">
            입장하실 워크스페이스를 선택해주세요.
          </p>
        </header>
        <main className="flex-1 flex justify-center items-start w-full">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default MainPage;