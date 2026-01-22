import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import {
  Smile,
  Meh,
  Frown,
  Calendar,
  ChevronRight,
  PenLine,
  MessageCircle,
} from 'lucide-react';

// 테스트용 온도 설정
const MOCK_TEMP = 36.5;

export default function TeacherDashboard() {
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState(new Date());

  // 실시간 시계 설정
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // 날짜/시간 포맷팅 함수
  const formatDate = (date: Date) => {
    return date.toLocaleString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  // 온도에 따른 테마 결정 함수
  const getTempTheme = (temp: number) => {
    if (temp >= 36.5) {
      return {
        bg: 'bg-gradient-to-br from-primary-500 to-orange-400',
        icon: Smile,
        status: '따뜻해요',
        desc: '아이들의 마음이 활짝 열려있어요! 긍정적인 상호작용이 기대됩니다.',
        shadow: 'shadow-primary-500/30',
      };
    } else if (temp >= 35.0) {
      return {
        bg: 'bg-gradient-to-br from-emerald-400 to-teal-500',
        icon: Meh,
        status: '적당해요',
        desc: '차분하고 안정적인 하루입니다. 수업 집중도가 좋을 것 같아요.',
        shadow: 'shadow-emerald-500/30',
      };
    } else {
      return {
        bg: 'bg-gradient-to-br from-blue-400 to-indigo-500',
        icon: Frown,
        status: '차가워요',
        desc: '아이들의 기분이 조금 가라앉아 있어요. 따뜻한 말 한마디가 필요해요.',
        shadow: 'shadow-blue-500/30',
      };
    }
  };

  const theme = getTempTheme(MOCK_TEMP);
  const TempIcon = theme.icon;

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* 상단 인사말 영역 */}
      <div className="flex justify-between items-end px-1">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            안녕하세요, 김싸피 선생님!
          </h1>
          <p className="text-gray-500 mt-1">
            오늘도 아이들과 따뜻한 하루 보내세요.
          </p>
        </div>
        {/* 실시간 시계 표시 */}
        <div className="text-sm font-medium text-gray-500 bg-white px-4 py-2 rounded-full shadow-sm border border-gray-100">
          🕒 {formatDate(currentTime)}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* 동적 온도 위젯 */}
        <div
          className={`md:col-span-8 ${theme.bg} rounded-3xl p-8 text-white shadow-xl ${theme.shadow} relative overflow-hidden group transition-colors duration-500`}
        >
          <div className="relative z-10">
            <h3 className="text-lg font-semibold opacity-90">
              오늘의 우리 반 온도
            </h3>
            <div className="mt-4 flex items-end gap-3">
              <span className="text-6xl font-bold tracking-tighter">
                {MOCK_TEMP}°C
              </span>
              <span className="mb-2 text-lg opacity-90 font-medium bg-white/20 px-3 py-1 rounded-full backdrop-blur-sm">
                {theme.status}
              </span>
            </div>
            <p className="mt-6 text-sm opacity-95 max-w-md leading-relaxed border-l-2 border-white/30 pl-4 font-medium">
              {theme.desc}
            </p>
          </div>
          <div className="absolute -right-10 -bottom-10 opacity-20 transition-transform duration-700 group-hover:scale-110 group-hover:rotate-12">
            <TempIcon size={240} />
          </div>
        </div>

        {/* 빠른 기록 & 상담 */}
        <div className="md:col-span-4 bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col">
          <h3 className="text-lg font-bold text-gray-900 mb-4">빠른 업무</h3>
          <div className="flex-1 grid grid-cols-2 gap-3">
            {/* 관찰일지 버튼 */}
            <button
              onClick={() => navigate('/teacher/records')}
              className="w-full flex flex-col items-center justify-center gap-2 p-3 bg-gray-50 rounded-2xl hover:bg-orange-50 hover:text-orange-600 transition-all border border-transparent hover:border-orange-100 group text-center"
            >
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-gray-600 group-hover:text-orange-500">
                <PenLine size={24} />
              </div>
              <div>
                <span className="block text-sm font-bold text-gray-800 group-hover:text-orange-700">
                  관찰 기록
                </span>
                <span className="text-xs text-gray-400">특이사항 작성</span>
              </div>
            </button>

            {/* 상담 관리 버튼 */}
            <button
              onClick={() => navigate('/teacher/counseling')}
              className="w-full flex flex-col items-center justify-center gap-2 p-3 bg-gray-50 rounded-2xl hover:bg-indigo-50 hover:text-indigo-600 transition-all border border-transparent hover:border-indigo-100 group text-center"
            >
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-gray-600 group-hover:text-indigo-500">
                <MessageCircle size={24} />
              </div>
              <div>
                <span className="block text-sm font-bold text-gray-800 group-hover:text-indigo-700">
                  상담 관리
                </span>
                <span className="text-xs text-gray-400">일정 및 화상</span>
              </div>
            </button>
          </div>
        </div>

        {/* 일정 영역 */}
        <div className="md:col-span-8 bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Calendar className="text-primary-500" size={20} />
              오늘의 일정
            </h3>
            <button className="text-xs text-gray-400 hover:text-gray-600 flex items-center transition-colors">
              전체보기 <ChevronRight size={14} />
            </button>
          </div>
          <div className="space-y-3">
            {[
              {
                time: '10:00',
                title: '학부모 상담 (이영희)',
                type: 'counseling',
                color: 'bg-blue-400',
              },
              {
                time: '14:00',
                title: '교직원 회의',
                type: 'meeting',
                color: 'bg-green-400',
              },
            ].map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-4 p-4 rounded-2xl bg-gray-50 border border-gray-100 hover:bg-white hover:shadow-md transition-all duration-200"
              >
                <div className="w-14 text-center font-bold text-gray-700">
                  {item.time}
                </div>
                <div className={`w-1.5 h-10 ${item.color} rounded-full`}></div>
                <div className="flex-1">
                  <p className="font-bold text-gray-900">{item.title}</p>
                </div>
                {item.type === 'counseling' && (
                  <Button
                    size="sm"
                    variant="outline"
                    className="h-8 text-xs bg-white"
                  >
                    기록하기
                  </Button>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 기분 상태*/}
        <div className="md:col-span-4 bg-white rounded-3xl p-5 shadow-sm border border-gray-100 flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold text-gray-900">
              아이들 기분 상태
            </h3>
            <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-md">
              총 24명
            </span>
          </div>

          <div className="flex-1 grid grid-cols-3 gap-3">
            <div className="flex flex-col items-center justify-center bg-green-50 rounded-2xl p-2 gap-1 hover:bg-green-100 transition-colors cursor-pointer group">
              <Smile className="text-green-500 mb-1" size={32} />
              <span className="text-xs font-bold text-green-600">좋았어!</span>
              <span className="text-xl font-extrabold text-green-700">14</span>
            </div>

            <div className="flex flex-col items-center justify-center bg-yellow-50 rounded-2xl p-2 gap-1 hover:bg-yellow-100 transition-colors cursor-pointer group">
              <Meh className="text-yellow-500 mb-1" size={32} />
              <span className="text-xs font-bold text-yellow-600 whitespace-nowrap">
                그냥 그랬어
              </span>
              <span className="text-xl font-extrabold text-yellow-700">8</span>
            </div>

            <div className="flex flex-col items-center justify-center bg-blue-50 rounded-2xl p-2 gap-1 hover:bg-blue-100 transition-colors cursor-pointer group">
              <Frown className="text-blue-500 mb-1" size={32} />
              <span className="text-xs font-bold text-blue-600">속상했어</span>
              <span className="text-xl font-extrabold text-blue-700">2</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
