// ondofront/src/features/student/components/DiaryListModal.tsx
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom'; // Portal 사용을 위해 추가
import { X, Loader, ServerCrash, ChevronLeft, ChevronRight } from 'lucide-react';
import { apiClient } from '@/api/apiClient';
import { useAuthStore } from '@/stores/authStore';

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

const ITEMS_PER_PAGE = 5; // 한 페이지당 보여줄 일기 개수

export const DiaryListModal = ({ isOpen, onClose }: DiaryListModalProps) => {
  const { currentClassId } = useAuthStore();
  const [diaries, setDiaries] = useState<Diary[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 페이지네이션 상태
  const [currentPage, setCurrentPage] = useState(1);

  // 모달이 열릴 때 스크롤 막기
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      fetchDiaries();
      setCurrentPage(1); // 모달 열 때 1페이지로 초기화
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, currentClassId]);

  const fetchDiaries = async () => {
    setIsLoading(true);
    setError(null);

    if (!currentClassId) {
      setError('현재 반 ID를 찾을 수 없습니다.');
      setIsLoading(false);
      return;
    }

    try {
      const response = await apiClient.get(`/students/${currentClassId}/me/diary`);
      if (response.data && response.data.success) {
        setDiaries(response.data.data.diaries || []);
      } else {
        throw new Error(response.data.message || '일기 목록을 가져올 수 없습니다.');
      }
    } catch (err: any) {
      setError(err.message || '오류가 발생했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  // 현재 페이지에 해당하는 데이터 계산
  const totalPages = Math.ceil(diaries.length / ITEMS_PER_PAGE);
  const currentDiaries = diaries.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  if (!isOpen) return null;

  // createPortal을 사용하여 body 바로 아래에 렌더링 (화면 정중앙 보장)
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-200 p-4">
      {/* 모달 컨테이너 */}
      <div className="bg-white w-full max-w-2xl rounded-3xl shadow-2xl flex flex-col max-h-[85vh] overflow-hidden animate-in zoom-in-95 duration-200">
        
        {/* 헤더 */}
        <div className="flex-shrink-0 flex justify-between items-center p-6 border-b bg-white z-10">
          <h3 className="text-xl font-bold text-gray-800">📖 내 일기장</h3>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors"
          >
            <X size={20} className="text-gray-500" />
          </button>
        </div>

        {/* 컨텐츠 (스크롤 영역) */}
        <div className="flex-1 overflow-y-auto p-6 bg-gray-50/50">
          {isLoading ? (
            <div className="flex h-40 items-center justify-center gap-2 text-gray-500">
              <Loader className="animate-spin" /> 로딩 중...
            </div>
          ) : error ? (
            <div className="flex h-40 flex-col items-center justify-center gap-2 text-red-500">
              <ServerCrash /> {error}
            </div>
          ) : diaries.length === 0 ? (
            <div className="flex h-40 items-center justify-center text-gray-500">
              작성된 일기가 없습니다.
            </div>
          ) : (
            <ul className="space-y-4">
              {currentDiaries.map((diary) => (
                <li key={diary.id} className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                  <p className="text-sm text-primary-500 font-bold mb-2">
                    {new Date(diary.diaryDate).toLocaleDateString('ko-KR', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      weekday: 'long',
                    })}
                  </p>
                  <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                    {diary.content}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 푸터 (페이지네이션) */}
        {diaries.length > 0 && !isLoading && !error && (
          <div className="flex-shrink-0 p-4 border-t bg-white flex justify-center items-center gap-4">
            <button
              onClick={() => handlePageChange(Math.max(currentPage - 1, 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={20} />
            </button>
            <span className="text-sm font-medium text-gray-600">
              {currentPage} / {totalPages === 0 ? 1 : totalPages}
            </span>
            <button
              onClick={() => handlePageChange(Math.min(currentPage + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body // Portal Target
  );
};