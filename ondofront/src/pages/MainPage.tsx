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
  // 운영 서버 로그 확인 후 최종 수정: ROLE_USER를 교사로 간주
  switch (backendRole) {
    case 'ROLE_TEACHER':
    case 'ROLE_ADMIN':
    case 'ROLE_USER': // 운영 서버에서 teacher@test.com이 ROLE_USER로 들어오므로 teacher로 간주
      return 'teacher';
    case 'ROLE_STUDENT':
      return 'student';
    case 'ROLE_PARENT':
      return 'parent';
    default:
      console.error('알 수 없는 백엔드 역할:', backendRole); // warn 대신 error로 변경
      return 'student'; // 안전한 기본값
  }
};

const MainPage = () => {
  const { user } = useAuthStore();
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [globalRole, setGlobalRole] = useState<'teacher' | 'parent' | 'student' | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // user 객체가 로드되기 전까지 로딩 화면 표시 (타이밍 이슈 방지)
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
    if (isLoading || !globalRole) { // globalRole이 결정되기 전까지 로딩
      return (
        <div className="flex items-center justify-center gap-2 text-gray-500 py-20">
          <Loader className="animate-spin" /> 워크스페이스 정보를 불러오는 중...
        </div>
      );
    }
    if (error) {
      return <div className="text-center text-red-500 py-20">{error}</div>;
    }

    // --- 역할별 핵심 분기 로직 ---

    if (globalRole === 'parent' && classrooms.length === 0) {
      return <FindChildCard />;
    }

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 w-full justify-center">
        {classrooms.map((room) => (
          <WorkspaceCard key={room.id} workspace={{...room, role: globalRole}} />
        ))}
        {globalRole === 'teacher' && (
           <div className="flex items-center justify-center">
             <button
               onClick={() => setIsCreateModalOpen(true)}
               className="w-full max-w-sm h-full p-6 bg-white border-2 border-dashed border-gray-300 rounded-2xl flex flex-col items-center justify-center text-center hover:border-primary-500 hover:bg-primary-50 transition-all group"
             >
               <div className="p-3 mb-4 bg-gray-100 rounded-full group-hover:bg-primary-100 transition-colors">
                 <PlusCircle className="w-8 h-8 text-gray-500 group-hover:text-primary-600 transition-colors" />
               </div>
               <h3 className="text-xl font-bold text-gray-600 group-hover:text-primary-700 transition-colors">
                 새 반 생성하기
               </h3>
             </button>
           </div>
        )}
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
        
        {/* 교사일 경우에만 '새 반 생성' 모달 트리거 버튼 표시 */}
        {globalRole === 'teacher' && (
          <div className="flex justify-end mt-4">
            <Button onClick={() => setIsCreateModalOpen(true)}>
                <PlusCircle size={18} className="mr-2" />
                새 반 생성
            </Button>
          </div>
        )}
      </div>

      <CreateClassModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => window.location.reload()}
      />
    </div>
  );
};

export default MainPage;
