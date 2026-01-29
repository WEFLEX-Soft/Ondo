import { useState, useEffect } from 'react';
import { Send, Smile, Meh, Frown, Loader, ServerCrash, Star, Cloud, Sun } from 'lucide-react'; // Cloud, Sun 아이콘 추가
import { Button } from '@/components/ui/Button';
import { apiClient } from '@/api/apiClient';
import { useAuthStore } from '@/stores/authStore';
import { useUiStore } from '@/stores/uiStore';

interface Student {
  id: number;
  email: string;
  studentNumber: number;
  name: string;
  birthDate: string;
  gender: 'MALE' | 'FEMALE';
  memo: string;
}

export default function StudentDashboard() {
  const { currentClassId } = useAuthStore();
  const { setPageBgClass } = useUiStore();
  const [student, setStudent] = useState<Student | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [mood, setMood] = useState<'good' | 'neutral' | 'bad' | null>(null);
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    const fetchStudentData = async () => {
      if (!currentClassId) {
        setError('현재 반 ID를 찾을 수 없습니다. 메인 페이지에서 반을 선택해주세요.');
        setIsLoading(false);
        return;
      }
      try {
        const response = await apiClient.get(`/students/${currentClassId}/me`);
        if (response.data && response.data.success) {
          setStudent(response.data.data);
        } else {
          throw new Error(
            response.data.message || '학생 정보를 가져올 수 없습니다.',
          );
        }
      } catch (err: any) {
        setError(err.message || '데이터를 불러오는 중 오류가 발생했습니다.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStudentData();
  }, [currentClassId]);

  const moodMapping = {
    good: 'HAPPY',
    neutral: 'NORMAL',
    bad: 'SAD',
  };

  const moodStyles = {
    good: 'bg-green-50',
    neutral: 'bg-yellow-50',
    bad: 'bg-blue-50',
  };
  const pageBgColor = mood ? moodStyles[mood] : 'bg-gray-50';

  useEffect(() => {
    setPageBgClass(pageBgColor);
    return () => {
      setPageBgClass('bg-gray-50');
    };
  }, [pageBgColor, setPageBgClass]);

  const handleSubmit = async () => {
    if (!mood || !content.trim() || !currentClassId) {
      alert('오늘의 기분과 일기 내용을 모두 입력해주세요!');
      return;
    }
    setIsSubmitting(true);
    const writtenDate = new Date().toISOString().split('T')[0];

    try {
      await apiClient.post(`/students/${currentClassId}/me/diary`, {
        content: content,
        writtenDate: writtenDate,
        mood: moodMapping[mood],
      });

      setShowSuccess(true);
      setTimeout(() => {
        setShowSuccess(false);
        setMood(null);
        setContent('');
      }, 2000);
    } catch (error) {
      console.error('일기 제출 실패:', error);
      alert('일기 제출에 실패했습니다. 다시 시도해주세요.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center gap-2">
        <Loader className="animate-spin" /> 로딩 중...
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex h-[80vh] flex-col items-center justify-center gap-2 text-red-500">
        <ServerCrash /> {error}
      </div>
    );
  }

  return (
    <div className="relative max-w-3xl mx-auto h-full flex flex-col justify-center items-center text-center space-y-10 animate-in fade-in zoom-in-95 duration-500 p-8">
      {/* 배경 요소들 */}
      <div className="absolute top-10 left-10 text-blue-300 animate-pulse-slow">
        <Cloud size={80} />
      </div>
      <div className="absolute bottom-20 right-10 text-yellow-300 animate-bounce-slow">
        <Star size={60} />
      </div>
      <div className="absolute top-10 right-10 text-primary-400 animate-spin-slow">
        <Sun size={90} />
      </div>


      {showSuccess && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in">
          <div className="text-center text-white">
            <Star className="w-24 h-24 text-yellow-300 mx-auto animate-in fade-in zoom-in-150-out spin-in-12 duration-1000" />
            <p className="text-3xl font-extrabold mt-4 animate-in fade-in slide-in-from-bottom-5 delay-200 duration-500">
              참 잘했어요!
            </p>
          </div>
        </div>
      )}

      {/* 1. 인사말 */}
      <div className="space-y-4 z-10"> {/* z-index를 줘서 배경요소 위에 보이게 */}
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight flex flex-col gap-2">
          <span>{student?.name.slice(1, 3)} 안녕!</span>
          <span className="text-primary-500">오늘 하루는 어땠어?</span>
        </h1>
        <p className="text-xl text-gray-500 font-medium">
          {student?.name.slice(1, 3)}의 이야기를 들려줘. 선생님만 볼 수 있어!
        </p>
      </div>

      {/* 2. 기분 선택 (이모지) */}
      <div className="flex gap-6 z-10"> {/* z-index를 줘서 배경요소 위에 보이게 */}
        {[
          { id: 'good', icon: Smile, label: '좋았어!', color: 'text-green-500' },
          { id: 'neutral', icon: Meh, label: '그냥 그랬어', color: 'text-yellow-500' },
          { id: 'bad', icon: Frown, label: '속상했어', color: 'text-blue-500' },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setMood(item.id as any)}
            className={`flex flex-col items-center gap-2 p-4 rounded-2xl transition-all transform hover:scale-110 duration-300 bg-white/50 ${
              mood === item.id
                ? 'ring-4 ring-primary-200 scale-110 shadow-lg'
                : 'opacity-70 hover:opacity-100'
            }`}
          >
            <item.icon size={48} className={item.color} />
            <span className="text-sm font-bold text-gray-600">
              {item.label}
            </span>
          </button>
        ))}
      </div>

      {/* 3. 입력창 */}
      <div className="w-full relative group z-10"> {/* z-index를 줘서 배경요소 위에 보이게 */}

        <div className="relative bg-white rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100 p-2 flex items-end">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="오늘 급식 정말 맛있었어! 그리고 체육 시간에..."
            className="w-full bg-transparent border-none focus:ring-0 resize-none text-lg p-4 min-h-[120px] placeholder:text-gray-400 outline-none"
            disabled={isSubmitting}
          />
          <Button
            onClick={handleSubmit}
            disabled={isSubmitting || !mood || !content.trim()}
            className="mb-2 mr-2 rounded-xl w-12 h-12 p-0 flex items-center justify-center"
          >
            {isSubmitting ? (
              <svg
                className="animate-spin h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <Send size={20} />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
