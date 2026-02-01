import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Video, Calendar } from 'lucide-react';
import { apiClient } from '@/api/apiClient'; // API 클라이언트
import { Bell } from 'lucide-react';


/* ===============================
   더미 데이터
================================ */
const CHILDREN = [
  { id: 1, name: "김민준", grade: "6학년 4반", img: "👦", school: "싸피초등학교" },
  { id: 2, name: "김서연", grade: "3학년 2반", img: "👧", school: "싸피초등학교" },
];

const TIME_TABLE = [
  { period: 1, mon: '국어', tue: '수학', wed: '체육', thu: '영어', fri: '과학' },
  { period: 2, mon: '수학', tue: '사회', wed: '음악', thu: '과학', fri: '국어' },
  { period: 3, mon: '영어', tue: '과학', wed: '미술', thu: '체육', fri: '수학' },
  { period: 4, mon: '사회', tue: '도덕', wed: '미술', thu: '국어', fri: '실과' },
  { period: 5, mon: '체육', tue: '영어', wed: '', thu: '동아리', fri: '사회' },
];

const NOTICE_LIST = [
  { date: '02/01', text: '1. 차 조심! 사람 조심! 감기 조심!\n2. 수학익힘책 122~123쪽 숙제(내일까지)\n3. 다음주 월요일 받아쓰기 15번 시험 공부해오기\n4. 색연필, 싸인펜 가져오기\n5. 다음주 월요일 현장체험학습' },
  { date: '01/31', text: '1. 비 예보 있음. 우산 챙겨오기\n2. 국어 34~35쪽 숙제(내일까지)\n3. 다음주 월요일 받아쓰기 15번 시험 공부해오기\n4. 음악수업 준비물: 리코더' },
  { date: '01/30', text: '1. 우리반에서 감기가 유행중입니다.\n2. 국어 교과서 읽기\n3. 받아쓰기 12번 연습\n4. 준비물: 가위, 풀, 색종이'},
  { date: '01/29', text: '1. 횡단보도에서 손 들고 건너기\n2. 수학 익힘책 56~57쪽\n3. 월요일 받아쓰기 15번\n4. 내일 체육활동을 위한 편한 복장, 운동화' },
  { date: '01/28', text: '1. 바르고 고운말 쓰기\n2. 받아쓰기 공책 준비\n3. 도서관에서 책 1권 빌려 읽기(이번주 숙제)\n4. 개인 물병 챙겨다니기' },
];



export default function ParentDashboard() {
  const navigate = useNavigate();
  const [currentChildIdx, setCurrentChildIdx] = useState(0);
  const [noticeIdx, setNoticeIdx] = useState(0);
  const [startX, setStartX] = useState<number | null>(null);
  const [offsetX, setOffsetX] = useState(0);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [todaySchedule, setTodaySchedule] = useState<any | null>(null);
  
const [futureSchedules, setFutureSchedules] = useState<any[]>([]);
  


  const currentChild = CHILDREN[currentChildIdx];
  const isTodayCounseling = true;

  const nextChild = () => {
    setCurrentChildIdx((prev) => (prev + 1) % CHILDREN.length);
  };

  const prevChild = () => {
    setCurrentChildIdx((prev) => (prev - 1 + CHILDREN.length) % CHILDREN.length);
  };

  useEffect(() => {
  const fetchSchedules = async () => {
    try {
      const res = await apiClient.get('/schedule?parentId=4');
      const data = res.data;
      console.log(data)

      const parseLocalDate = (dateStr: string) =>
        new Date(dateStr.replace(' ', 'T'));

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const isSameDay = (a: Date, b: Date) =>
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate();

      // ✅ 오늘 일정
      const todayItem = data.find((item: any) =>
        isSameDay(parseLocalDate(item.scheduledAt), today)
      );

      // ✅ 이후 일정
      const futureItems = data.filter((item: any) => {
        const d = parseLocalDate(item.scheduledAt);
        d.setHours(0, 0, 0, 0);
        return d.getTime() > today.getTime();
      });

      setSchedules(data);
      setTodaySchedule(todayItem || null);
      setFutureSchedules(futureItems);

      console.log('오늘 일정:', todayItem);
      console.log('이후 일정:', futureItems);

    } catch (err) {
      console.error('상담 일정 조회 실패', err);
    }
  };

  fetchSchedules();
}, []);




  return (
    <div className="h-[calc(100vh-100px)] animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full
                lg:[grid-template-rows:50%_50%]">


        {/* ================= Row 1 / Col 1 : 아이 선택 ================= */}
        <div className="lg:col-span-1 h-full">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 relative text-center h-full flex flex-col justify-center">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-6">
              My Children
            </h3>

            <div className="flex flex-col items-center">
              <div className="w-28 h-28 bg-yellow-50 rounded-full flex items-center justify-center text-6xl mb-4 shadow-inner ring-4 ring-white">
                {currentChild.img}
              </div>

              <h2 className="text-2xl font-extrabold text-gray-900 mb-1">
                {currentChild.name}
              </h2>
              <p className="text-gray-500 text-sm mb-3">
                {currentChild.school}
              </p>
              <span className="bg-primary-50 text-primary-700 px-4 py-1.5 rounded-full text-sm font-bold">
                {currentChild.grade}
              </span>
            </div>

            {CHILDREN.length > 1 && (
              <>
                <button
                  onClick={prevChild}
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white rounded-full shadow border"
                >
                  <ChevronLeft size={20} />
                </button>
                <button
                  onClick={nextChild}
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white rounded-full shadow border"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}
          </div>
        </div>

        {/* ================= Row 1 / Col 2~3 : 시간표 ================= */}
        <div className="lg:col-span-2 h-full">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col h-full">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-4">
              <Calendar size={22} className="text-primary-500" />
              이번 주 시간표
            </h2>

            <div className="grid grid-cols-6 text-center py-3 bg-gray-50 font-bold text-gray-600">
              <div>교시</div>
              <div>월</div>
              <div>화</div>
              <div>수</div>
              <div>목</div>
              <div>금</div>
            </div>

            <div className="flex-1 overflow-y-auto">
              {TIME_TABLE.map((row, idx) => (
                <div
                  key={idx}
                  className={`grid grid-cols-6 text-center py-3 border-b ${
                    row.mon === '점심' ? 'bg-orange-50/40' : ''
                  }`}
                >
                  <div className="font-bold text-gray-400">{row.period}</div>
                  {['mon','tue','wed','thu','fri'].map((day) => (
                    <div key={day}>{(row as any)[day]}</div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
{/* ================= 상담 일정 ================= */}
<div className="lg:col-span-1 h-full">
  <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 h-full flex flex-col">
    <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-4">
      <Video size={22} className="text-indigo-500" />
      상담 일정
    </h2>


    {/* ===== 오늘 예정된 상담 ===== */}
    <div className="bg-indigo-50 p-5 rounded-2xl border border-indigo-100 mb-4">
      <h4 className="font-bold text-gray-900 mb-1">오늘의 상담</h4>

      {todaySchedule ? (
        <>
          <p className="text-sm text-gray-600">
            {new Date(todaySchedule.scheduledAt).toLocaleString('ko-KR', {
              month: 'long',
              day: 'numeric',
              weekday: 'short',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>

          <p className="text-xs text-indigo-500 mt-1 font-medium">
            {todaySchedule.studentName}
          </p>

          <button
            onClick={() => navigate('/parent/meeting')}
            className="mt-4 w-full py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-bold rounded-xl flex items-center justify-center gap-2"
          >
            <Video size={16} />
            상담실 입장
          </button>
        </>
      ) : (
        <p className="text-sm text-gray-500">오늘 상담이 없습니다.</p>
      )}
    </div>

    {/* ===== 이후의 상담 ===== */}
    <div className="bg-gray-50 p-5 rounded-2xl border border-gray-200">
      <h4 className="font-bold text-gray-900 mb-3">예정된 상담</h4>

      {futureSchedules.length === 0 ? (
        <p className="text-sm text-gray-500">예정된 상담이 없습니다.</p>
      ) : (
        <ul className="space-y-3">
          {futureSchedules.map(schedule => (
            <li key={schedule.id} className="text-sm">
              <p className="text-gray-700">
                {new Date(schedule.scheduledAt).toLocaleString('ko-KR', {
                  month: 'long',
                  day: 'numeric',
                  weekday: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
              <p className="text-xs text-gray-500">
                {schedule.studentName}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  </div>
</div>


        {/* ================= Row 2 / Col 2~3 : 알림장 ================= */}
        <div className="lg:col-span-2 h-full">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 h-full flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-4">
                <Bell size={22} className="text-emerald-500" />
                알림장
              </h2>


              <div className="flex items-center gap-2">
                <button
                  onClick={() => setNoticeIdx((prev) => Math.max(prev - 1, 0))}
                  disabled={noticeIdx === 0}
                  className={`p-1.5 rounded-full border
                    ${noticeIdx === 0 ? 'text-gray-300' : 'hover:bg-gray-100'}
                  `}
                >
                  <ChevronLeft size={16} />
                </button>
                <button
                  onClick={() => setNoticeIdx((prev) => Math.min(prev + 1, NOTICE_LIST.length - 1))}
                  disabled={noticeIdx === NOTICE_LIST.length - 1}
                  className={`p-1.5 rounded-full border
                    ${noticeIdx === NOTICE_LIST.length - 1 ? 'text-gray-300' : 'hover:bg-gray-100'}
                  `}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-hidden">
              <div
                className="flex transition-transform duration-300 ease-out"
                style={{ transform: `translateX(${-noticeIdx * 100}%)` }}
              >
                {NOTICE_LIST.map((notice, idx) => (
                  <div key={idx} className="min-w-full bg-gray-50 rounded-2xl p-5 border">
                    <p className="text-base font-bold mb-2">{notice.date}</p>
                    <p className="text-base whitespace-pre-line leading-relaxed">
                      {notice.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-center gap-2 mt-4">
              {NOTICE_LIST.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setNoticeIdx(idx)}
                  className={`w-2.5 h-2.5 rounded-full ${
                    idx === noticeIdx ? 'bg-primary-500' : 'bg-gray-300'
                  }`}
                />
              ))}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
