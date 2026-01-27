import { useState, useEffect } from 'react';
import { Send, Smile, Meh, Frown, Loader, ServerCrash } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { apiClient } from '@/api/apiClient';
import { useAuthStore } from '@/stores/authStore';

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
  const { currentClassId } = useAuthStore(); // currentClassId를 스토어에서 가져옴
  const [student, setStudent] = useState<Student | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [mood, setMood] = useState<'good' | 'neutral' | 'bad' | null>(null);
  const [content, setContent] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchStudentData = async () => {
      if (!currentClassId) {
        setError('현재 반 ID를 찾을 수 없습니다. 메인 페이지에서 반을 선택해주세요.');
        setIsLoading(false);
        return;
      }

      try {
        const response = await apiClient.get(
          `/students/${currentClassId}/me`, // `/api/v1` 제거
        );
        if (response.data && response.data.success) {
          setStudent(response.data.data);
        } else {
          throw new Error(response.data.message || '학생 정보를 가져올 수 없습니다.');
        }
      } catch (err: any) {
        setError(err.message || '데이터를 불러오는 중 오류가 발생했습니다.');
        console.error(err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStudentData();
  }, [currentClassId]); // currentClassId가 변경될 때마다 재실행


  const moodMapping = {
    good: 'HAPPY',
    neutral: 'NORMAL',
    bad: 'SAD',
  };

  const handleSubmit = async () => {
    if (!mood || !content.trim()) {
      alert('오늘의 기분과 일기 내용을 모두 입력해주세요!');
      return;
    }

    if (!currentClassId) {
      alert('현재 반 ID를 찾을 수 없어 일기를 제출할 수 없습니다. 메인 페이지에서 반을 선택해주세요.');
      return;
    }

    setIsSubmitting(true);

    const writtenDate = new Date().toISOString().split('T')[0]; // YYYY-MM-DD

    try {
      await apiClient.post(`/students/${currentClassId}/me/diary`, { // `/api/v1` 제거
        content: content,
        writtenDate: writtenDate,
        mood: moodMapping[mood],
      });

      alert('오늘의 일기가 성공적으로 제출되었습니다!');
      setMood(null);
      setContent('');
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
    <div className="max-w-3xl mx-auto h-[80vh] flex flex-col justify-center items-center text-center space-y-10 animate-in fade-in zoom-in-95 duration-500">
      {/* 1. 인사말 */}
      <div className="space-y-4">
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight">
          안녕, {student?.name}! 👋
          <br />
          <span className="text-primary-500">오늘 하루는 어땠어?</span>
        </h1>
        <p className="text-xl text-gray-500 font-medium">
          너의 이야기를 들려줘. 선생님만 볼 수 있어!
        </p>
      </div>

      {/* 2. 기분 선택 (이모지) */}
      <div className="flex gap-6">
        {[
          {
            id: 'good',
            icon: Smile,
            label: '좋았어!',
            color: 'text-green-500',
            bg: 'bg-green-50 hover:bg-green-100',
          },
          {
            id: 'neutral',
            icon: Meh,
            label: '그냥 그랬어',
            color: 'text-yellow-500',
            bg: 'bg-yellow-50 hover:bg-yellow-100',
          },
          {
            id: 'bad',
            icon: Frown,
            label: '속상했어',
            color: 'text-blue-500',
            bg: 'bg-blue-50 hover:bg-blue-100',
          },
        ].map((item) => (
          <button
            key={item.id}
            onClick={() => setMood(item.id as any)}
            className={`flex flex-col items-center gap-2 p-4 rounded-2xl transition-all transform hover:scale-110 ${
              mood === item.id
                ? 'ring-4 ring-primary-200 scale-110 shadow-lg'
                : 'opacity-70 hover:opacity-100'
            } ${item.bg}`}
          >
            <item.icon size={48} className={item.color} />
            <span className="text-sm font-bold text-gray-600">
              {item.label}
            </span>
          </button>
        ))}
      </div>

      {/* 3. 입력창 */}
      <div className="w-full relative group">
        <div className="absolute inset-0 bg-gradient-to-r from-primary-100 to-orange-100 rounded-3xl blur opacity-20 group-hover:opacity-40 transition-opacity"></div>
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
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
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
