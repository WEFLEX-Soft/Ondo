import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { apiClient } from '@/api/apiClient';
import { useAuthStore } from '@/stores/authStore';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { PlusCircle, Loader, ServerCrash, School, Users } from 'lucide-react';

// --- 타입 정의 (백엔드 ClassroomSummaryResponse와 일치) ---
interface Classroom {
  id: number;
  name: string;
  year: number;
  description: string;
  teacher: {
    id: number;
    username: string;
  };
  myRole: string;
}

const classSchema = z.object({
  name: z.string().min(1, '반 이름을 입력해주세요.'),
  year: z.number().min(2020, '연도를 입력해주세요.'),
  grade: z.number().min(1, '학년을 입력해주세요.'),
  description: z.string().optional(),
});

type ClassFormInputs = z.infer<typeof classSchema>;


// --- 메인 페이지 컴포넌트 ---
export default function MainPage() {
  const navigate = useNavigate();
  const setCurrentClassId = useAuthStore((state) => state.setCurrentClassId);

  // --- 상태 관리 ---
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // --- 데이터 패칭 ---
  const fetchClassrooms = async () => {
    setIsLoading(true);
    try {
      const response = await apiClient.get('/classrooms');
      setClassrooms(response.data?.data?.classrooms || []);
    } catch (err) {
      console.error("반 목록 조회 실패:", err);
      setError("반 목록을 불러오는 데 실패했습니다.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchClassrooms();
  }, []);

  // --- 핸들러 함수 ---
  const handleClassroomEntry = async (classId: number) => {
    try {
      const response = await apiClient.get(`/classrooms/${classId}/entry`);
      const role = response.data?.data; // TEACHER, STUDENT, PARENT, DEFAULT

      // 역할에 따라 다른 페이지로 이동 전, 현재 교실 ID를 스토어에 저장
      setCurrentClassId(classId);

      if (role === 'TEACHER') {
        navigate('/teacher');
      } else if (role === 'STUDENT') {
        navigate('/students');
      } else if (role === 'PARENT') {
        navigate('/parent');
      } else {
        alert('해당 반에 접근 권한이 없습니다.');
        setCurrentClassId(null); // 진입 실패 시 ID 초기화
      }
    } catch (err) {
      console.error("반 진입 실패:", err);
      alert("반에 진입하는 데 실패했습니다.");
      setCurrentClassId(null); // 진입 실패 시 ID 초기화
    }
  };

  // --- 렌더링 로직 ---
  const renderContent = () => {
    if (isLoading) {
      return <div className="flex items-center justify-center gap-2 text-gray-500"><Loader className="animate-spin" /> 목록을 불러오는 중...</div>;
    }
    if (error) {
      return <div className="flex flex-col items-center justify-center gap-2 text-red-500"><ServerCrash /> {error}</div>;
    }
    if (classrooms.length === 0) {
      return (
          <div className="text-center text-gray-500">
              <p>아직 참여 중인 반이 없습니다.</p>
              <p>새로운 반을 생성해 보세요!</p>
          </div>
      );
    }
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {classrooms.map((room) => (
          <button
            key={room.id}
            onClick={() => handleClassroomEntry(room.id)}
            className="p-6 bg-white rounded-2xl shadow-sm border border-gray-200 hover:border-primary-500 hover:shadow-lg transition-all text-left group"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center">
                <School size={24} />
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-900 group-hover:text-primary-600">
                  {room.name}
                </h3>
                <p className="text-sm text-gray-500">{room.year}년 | {room.teacher?.username} 선생님</p>
              </div>
            </div>
            {/* 추가 정보 (예: 학생 수) */}
            <div className="flex justify-end items-center gap-2 text-sm text-gray-400 border-t border-gray-100 pt-4 mt-4">
              <Users size={14} />
              <span>학생 0명</span>
            </div>
          </button>
        ))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-4xl">
        <div className="text-center space-y-2 mb-10">
          <h1 className="text-3xl font-bold text-gray-900">내 워크스페이스</h1>
          <p className="text-gray-500">참여하고 있는 반 목록입니다. 입장할 반을 선택하거나 새 반을 생성하세요.</p>
        </div>

        <div className="flex justify-end mb-4">
            <Button onClick={() => setIsCreateModalOpen(true)}>
                <PlusCircle size={18} className="mr-2" />
                새 반 생성
            </Button>
        </div>

        <div className="bg-white/50 p-8 rounded-2xl shadow-inner border border-gray-200/50 min-h-[200px] flex items-center justify-center">
            {renderContent()}
        </div>
      </div>

      <CreateClassModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={fetchClassrooms} // 성공 시 목록 새로고침
      />
    </div>
  );
}


// --- 반 생성 모달 컴포넌트 ---
interface CreateClassModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

function CreateClassModal({ isOpen, onClose, onSuccess }: CreateClassModalProps) {
  const [error, setError] = useState<string | null>(null);
  const { register, handleSubmit, formState: { errors, isSubmitting }, reset } = useForm<ClassFormInputs>({
    resolver: zodResolver(classSchema),
  });

  const onSubmit = async (data: ClassFormInputs) => {
    setError(null);
    try {
      await apiClient.post('/classrooms', data);
      alert('🎉 새로운 반이 성공적으로 생성되었습니다!');
      reset(); // 폼 초기화
      onSuccess(); // 부모 컴포넌트에 성공 알림 -> 목록 새로고침
      onClose(); // 모달 닫기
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
