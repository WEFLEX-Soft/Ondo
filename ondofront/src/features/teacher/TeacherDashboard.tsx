import { Button } from '@/components/ui/Button';
import {
  Smile,
  Meh,
  Frown,
  Calendar,
  ChevronRight,
  PenLine,
} from 'lucide-react';

// 테스트용 온도 설정
const MOCK_TEMP = 35.0;
// 37.2 -> 따뜻함(주황)
// 36.0 -> 보통(초록)
// 34.0 -> 차가움(파랑)

export default function TeacherDashboard() {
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
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            반가워요, 김싸피 선생님!
          </h1>
          <p className="text-gray-500 mt-1">
            오늘도 아이들과 따뜻한 하루 보내세요.
          </p>
        </div>
        <div className="text-sm font-medium text-gray-500 bg-white px-4 py-2 rounded-full shadow-sm border border-gray-100">
          📅 2026년 1월 21일 (수)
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

        {/* 빠른 기록 */}
        <div className="md:col-span-4 bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col">
          <h3 className="text-lg font-bold text-gray-900 mb-4">빠른 기록</h3>
          <div className="flex-1 flex flex-col gap-3">
            <button className="flex-1 w-full flex flex-col items-center justify-center gap-3 p-4 bg-gray-50 rounded-2xl hover:bg-primary-50 hover:text-primary-600 transition-all border border-transparent hover:border-primary-100 group">
              <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform text-gray-600 group-hover:text-primary-500">
                <PenLine size={28} />
              </div>
              <span className="text-base font-semibold">관찰일지 작성하기</span>
              <span className="text-xs text-gray-400 group-hover:text-primary-400">
                아이들의 변화를 기록해요
              </span>
            </button>
          </div>
        </div>

        {/* 일정 & 기분 상태 */}
        <div className="md:col-span-7 bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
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

        <div className="md:col-span-5 bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900">
              아이들 기분 상태
            </h3>
            <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-md">
              총 24명
            </span>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-2 rounded-xl hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="bg-red-50 p-2.5 rounded-full text-red-500">
                  <Frown size={20} />
                </div>
                <span className="text-sm font-medium text-gray-700">
                  도움이 필요해요
                </span>
              </div>
              <span className="font-bold text-red-500 text-lg">2</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-xl hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="bg-yellow-50 p-2.5 rounded-full text-yellow-500">
                  <Meh size={20} />
                </div>
                <span className="text-sm font-medium text-gray-700">
                  보통이에요
                </span>
              </div>
              <span className="font-bold text-yellow-500 text-lg">8</span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-xl hover:bg-gray-50 transition-colors">
              <div className="flex items-center gap-3">
                <div className="bg-green-50 p-2.5 rounded-full text-green-500">
                  <Smile size={20} />
                </div>
                <span className="text-sm font-medium text-gray-700">
                  기분이 좋아요
                </span>
              </div>
              <span className="font-bold text-green-500 text-lg">14</span>
            </div>
          </div>
          <Button
            variant="ghost"
            className="w-full mt-4 text-gray-500 hover:text-primary-600 hover:bg-primary-50"
          >
            자세히 보기
          </Button>
        </div>
      </div>
    </div>
  );
}
