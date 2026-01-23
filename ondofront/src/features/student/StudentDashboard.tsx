import { useState } from 'react';
import { Send, Smile, Meh, Frown } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function StudentDashboard() {
  const [mood, setMood] = useState<'good' | 'neutral' | 'bad' | null>(null);

  return (
    <div className="max-w-3xl mx-auto h-[80vh] flex flex-col justify-center items-center text-center space-y-10 animate-in fade-in zoom-in-95 duration-500">
      {/* 1. 인사말 */}
      <div className="space-y-4">
        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 tracking-tight leading-tight">
          안녕, 김싸피! 👋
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
            placeholder="오늘 급식 정말 맛있었어! 그리고 체육 시간에..."
            className="w-full bg-transparent border-none focus:ring-0 resize-none text-lg p-4 min-h-[120px] placeholder:text-gray-400 outline-none"
          />
          <Button className="mb-2 mr-2 rounded-xl w-12 h-12 p-0 flex items-center justify-center">
            <Send size={20} />
          </Button>
        </div>
      </div>
    </div>
  );
}
