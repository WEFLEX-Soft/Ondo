import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { apiClient } from '@/api/apiClient';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { PlusCircle, Loader, ServerCrash, School, Users } from 'lucide-react';

// --- 타입 정의 ---
interface Classroom {
  classroomId: number;
  school: string;
  grade: number;
  classNum: number;
}

const classSchema = z.object({
  school: z.string().min(1, '학교 이름을 입력해주세요.'),
  grade: z.number(),
  classNum: z.number(),
});

type ClassFormInputs = z.infer<typeof classSchema>;


// --- 메인 페이지 컴포넌트 ---
export default function MainPage() {
  const navigate = useNavigate();
  
  // --- 상태 관리 ---
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // --- 데이터 패칭 ---
  const fetchClassrooms = async () => {
    setIsLoading(true);
    try {
      const response = await apiClient.get('/api/v1/classrooms');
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
      // TODO: 로딩 인디케이터 추가
      await apiClient.get(`/api/v1/classrooms/${classId}/entry`);
      // TODO: 여기서 반 ID를 스토어에 저장하는 로직이 필요할 수 있음
      navigate('/teacher'); // 우선 교사 대시보드로 이동
    } catch (err) {
      console.error("반 진입 실패:", err);
      alert("반에 진입하는 데 실패했습니다.");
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
            key={room.classroomId}
            onClick={() => handleClassroomEntry(room.classroomId)}
            className="p-6 bg-white rounded-2xl shadow-sm border border-gray-200 hover:border-primary-500 hover:shadow-lg transition-all text-left group"
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center">
                <School size={24} />
              </div>
              <div>
                <h3 className="font-bold text-lg text-gray-900 group-hover:text-primary-600">
                  {room.school}
                </h3>
                <p className="text-sm text-gray-500">{room.grade}학년 {room.classNum}반</p>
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
      await apiClient.post('/api/v1/classrooms', data);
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
            <Input label="학교 이름" placeholder="예: 싸피초등학교" error={errors.school?.message} {...register('school')} />
            <div className="grid grid-cols-2 gap-4">
                <Input label="학년" type="number" placeholder="예: 6" error={errors.grade?.message} {...register('grade', { valueAsNumber: true })} />
                <Input label="반" type="number" placeholder="예: 4" error={errors.classNum?.message} {...register('classNum', { valueAsNumber: true })} />
            </div>
            <div className="pt-4 flex justify-end">
                <Button type="submit" disabled={isSubmitting}>
                    {isSubmitting ? '생성 중...' : '생성하기'}
                </Button>
            </div>
        </form>
    </Modal>
  );
}
