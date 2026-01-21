import { Bell, MessageCircle, Calendar, Smile } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function ParentDashboard() {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      {/* 1. 상단 환영 메시지 */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          안녕하세요, 김싸피 학부모님! 🌷
        </h1>
        <p className="text-gray-500 mt-1">
          오늘도 아이의 학교 생활을 확인해보세요.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* (A) 내 아이 오늘 기분 (핵심) */}
        <div className="md:col-span-5 bg-white p-8 rounded-3xl border border-gray-100 shadow-sm flex flex-col items-center justify-center text-center relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-green-400 to-emerald-500"></div>
          <div className="bg-green-50 p-4 rounded-full mb-4 group-hover:scale-110 transition-transform duration-300">
            <Smile size={48} className="text-green-500" />
          </div>
          <h3 className="text-xl font-bold text-gray-900">오늘 기분 "좋음"</h3>
          <p className="text-gray-500 mt-2 text-sm leading-relaxed px-4">
            "체육 시간에 피구를 했는데 우리 팀이 이겨서 정말 신났어!" 라고
            일기를 썼네요.
          </p>
          <Button
            variant="outline"
            className="mt-6 w-full max-w-[200px] hover:bg-green-50 hover:text-green-600 hover:border-green-200"
          >
            일기 전체 보기
          </Button>
        </div>

        {/* (B) 알림장 & 공지 */}
        <div className="md:col-span-7 bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900 flex items-center gap-2">
              <Bell className="text-primary-500" size={20} />
              최근 알림장
            </h3>
            <span className="text-xs text-red-500 font-bold bg-red-50 px-2 py-1 rounded-full">
              New
            </span>
          </div>

          <div className="space-y-3 flex-1">
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 hover:bg-primary-50 transition-colors cursor-pointer">
              <div className="flex justify-between items-start mb-1">
                <span className="font-bold text-gray-900">
                  [준비물] 내일 미술 시간 재료 안내
                </span>
                <span className="text-xs text-gray-400">14:00</span>
              </div>
              <p className="text-sm text-gray-600 line-clamp-1">
                내일 미술 시간에는 찰흙 만들기를 할 예정입니다. 옷에 묻어도 되는
                여벌 옷을...
              </p>
            </div>
            <div className="p-4 bg-white rounded-2xl border border-gray-100 hover:bg-gray-50 transition-colors cursor-pointer">
              <div className="flex justify-between items-start mb-1">
                <span className="font-bold text-gray-900">
                  [가정통신문] 봄 현장체험학습 동의서
                </span>
                <span className="text-xs text-gray-400">어제</span>
              </div>
              <p className="text-sm text-gray-600 line-clamp-1">
                5월 10일 예정된 봄 현장체험학습 관련 가정통신문입니다.
              </p>
            </div>
          </div>
        </div>

        {/* (C) 바로가기 메뉴 */}
        <div className="md:col-span-12 grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {
              title: '상담 신청',
              icon: MessageCircle,
              color: 'text-purple-500',
              bg: 'bg-purple-50',
            },
            {
              title: '주간 일정',
              icon: Calendar,
              color: 'text-blue-500',
              bg: 'bg-blue-50',
            },
          ].map((item, idx) => (
            <button
              key={idx}
              className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all text-left group"
            >
              <div
                className={`${item.bg} p-3 rounded-xl group-hover:scale-110 transition-transform`}
              >
                <item.icon className={item.color} size={24} />
              </div>
              <span className="font-bold text-gray-700">{item.title}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
