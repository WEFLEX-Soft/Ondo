// ondofront/src/features/student/components/DiaryListModal.tsx
import { useEffect, useState } from 'react';
import { X, Loader, ServerCrash } from 'lucide-react';
import { apiClient } from '@/api/apiClient';
import { useAuthStore } from '@/stores/authStore'; // useAuthStore import

interface Diary {
  id: number;
  content: string;
  diaryDate: string;
  createdAt: string;
  updatedAt: string;
}

interface DiaryListModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const DiaryListModal = ({ isOpen, onClose }: DiaryListModalProps) => {
  const { currentClassId } = useAuthStore(); // currentClassId를 스토어에서 가져옴
  const [diaries, setDiaries] = useState<Diary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      const fetchDiaries = async () => {
        setIsLoading(true);
        setError(null);

        if (!currentClassId) {
            setError('현재 반 ID를 찾을 수 없어 일기 목록을 불러올 수 없습니다.');
            setIsLoading(false);
            return;
        }

        try {
          const response = await apiClient.get(
            `/students/${currentClassId}/me/diary`, // `/api/v1` 제거
          );
          if (response.data && response.data.success) {
            setDiaries(response.data.data.diaries || []);
          } else {
            throw new Error(
              response.data.message || '일기 목록을 가져올 수 없습니다.',
            );
          }
        } catch (err: any) {
          setError(err.message || '일기 목록을 불러오는 중 오류가 발생했습니다.');
          console.error(err);
        } finally {
          setIsLoading(false);
        }
      };
      fetchDiaries();
    }
  }, [isOpen, currentClassId]); // isOpen과 currentClassId가 변경될 때마다 재실행

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm animate-in fade-in-50 p-4">
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl flex flex-col max-h-[90vh]">
        {/* 모달 헤더 */}
        <div className="flex-shrink-0 flex justify-between items-center p-6 border-b">
          <h3 className="text-xl font-bold text-gray-800">내 일기장</h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-gray-100"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* 스크롤 가능한 콘텐츠 영역 */}
        <div className="overflow-y-auto p-6">
          {isLoading ? (
            <div className="flex h-full items-center justify-center gap-2 text-gray-500">
              <Loader className="animate-spin" /> 로딩 중...
            </div>
          ) : error ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 text-red-500">
              <ServerCrash /> {error}
            </div>
          ) : diaries.length === 0 ? (
            <div className="flex h-full items-center justify-center text-gray-500">
              작성된 일기가 없습니다.
            </div>
          ) : (
            <ul className="space-y-4">
              {diaries.map((diary) => (
                <li key={diary.id} className="bg-gray-50 p-4 rounded-xl border">
                  <p className="text-sm text-gray-500 font-medium mb-2">
                    {new Date(diary.diaryDate).toLocaleDateString('ko-KR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      weekday: 'long',
                    })}
                  </p>
                  <p className="text-gray-800 whitespace-pre-wrap">
                    {diary.content}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};
