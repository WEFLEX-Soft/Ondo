import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { useAuthStore } from '@/stores/authStore';
import { apiClient } from '@/api/apiClient';
import WorkspaceCard from '@/components/workspace/WorkspaceCard';
import FindChildCard from '@/features/parent/components/FindChildCard';
import { Loader, ServerCrash, PlusCircle } from 'lucide-react';

import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

// --- 타입 정의 ---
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
      console.error('알 수 없는 백엔드 역할:', backendRole);
      return 'student';
  }
};

// --- CreateClassModal 관련 타입 및 스키마 정의 ---
const classSchema = z.object({
  name: z.string().min(1, '반 이름을 입력해주세요.'),
  year: z.number().min(2020, '연도를 입력해주세요.'),
  grade: z.number().min(1, '학년을 입력해주세요.'),
  description: z.string().optional(),
});
type ClassFormInputs = z.infer<typeof classSchema>;
interface CreateClassModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}


// --- 메인 페이지 컴포넌트 ---
const MainPage = () => {
  const { user, setCurrentClassId } = useAuthStore();
  const navigate = useNavigate(); // useNavigate 가져오기
  
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [globalRole, setGlobalRole] = useState<'teacher' | 'parent' | 'student' | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // useEffect 훅을 최상단으로 이동 (Hooks 규칙 준수)
  useEffect(() => {
    // user 객체가 없으면 아직 인증 정보 로딩 중이므로, 추가 fetch를 하지 않고 로딩 상태를 유지
    if (!user) {
      setIsLoading(true); // user 로딩 중이면 계속 로딩 상태
      setGlobalRole(null); // globalRole도 리셋
      return; 
    }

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
          // /classrooms API에서 global role이 없으면 authStore의 user.role 사용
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
  }, [user]); // user가 변경될 때마다 이 효과를 다시 실행

  // user 객체가 로드되기 전까지 로딩 화면 표시 (타이밍 이슈 방지)
  if (!user) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <Loader className="animate-spin text-primary-500" size={48} />
      </div>
    );
  }

  const renderContent = () => {
    if (isLoading || !globalRole) {
      return (
        <div className="flex items-center justify-center gap-2 text-gray-500 py-20">
          <Loader className="animate-spin" /> 정보를 불러오는 중...
        </div>
      );
    }
    if (error) {
      return <div className="text-center text-red-500 py-20">{error}</div>;
    }

    // --- 역할별 핵심 분기 로직 ---

    if (globalRole === 'parent' && classrooms.length === 0) {
      return <div className="flex justify-center"><FindChildCard /></div>;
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

// --- 반 생성 모달 컴포넌트 ---
function CreateClassModal({ isOpen, onClose, onSuccess }: CreateClassModalProps) {
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<ClassFormInputs>({
    resolver: zodResolver(classSchema),
  });
  const navigate = useNavigate(); // useNavigate 추가
  const { setCurrentClassId } = useAuthStore(); // setCurrentClassId 추가

  const onSubmit = async (data: ClassFormInputs) => {
    setError(null);
    try {
      const response = await apiClient.post('/classrooms', data);
      alert('🎉 새로운 반이 성공적으로 생성되었습니다!');
      reset();
      onSuccess();
      onClose();

      // 생성된 반으로 자동 이동 로직 (MainPage의 handleClassroomEntry 참고)
      const newClassId = response.data?.data; // API 응답에서 새 반 ID를 가져와야 함
      if (newClassId) {
        // 새 반 생성 후, 해당 반으로 입장하는 로직 (선생님 역할)
        setCurrentClassId(newClassId);
        navigate('/teacher'); // 교사는 /teacher 경로로 이동
      }

    } catch (err: any) {
      console.error("반 생성 실패:", err);
      setError(err.response?.data?.message || '반 생성에 실패했습니다.');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="새로운 반 생성">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {error && <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">{error}</div>}
            <Input label="반 이름" placeholder="예: 6학년 4반" error={errors.name?.message} {...register('name')} />
            <div className="grid grid-cols-2 gap-4">
                <Input label="연도" type="number" placeholder="예: 2026" error={errors.year?.message} {...register('year', { valueAsNumber: true })} />
                <Input label="학년" type="number" placeholder="예: 6" error={errors.grade?.message} {...register('grade', { valueAsNumber: true })} />
            </div>
            <Input label="설명 (선택)" placeholder="반 설명을 입력하세요" error={errors.description?.message} {...register('description')} />
            <div className="pt-4 flex justify-end">
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? '생성 중...' : '생성하기'}
                </Button>
            </div>
        </form>
    </Modal>
  );
}
