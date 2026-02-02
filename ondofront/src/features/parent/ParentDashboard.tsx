import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Video,
  Calendar,
  Bell,
} from 'lucide-react';
import { apiClient } from '@/api/apiClient';

/* ===============================
   더미 데이터
================================ */

const TIME_TABLE = [
  { period: 1, mon: '국어', tue: '수학', wed: '체육', thu: '영어', fri: '과학' },
  { period: 2, mon: '수학', tue: '사회', wed: '음악', thu: '과학', fri: '국어' },
  { period: 3, mon: '영어', tue: '과학', wed: '미술', thu: '체육', fri: '수학' },
  { period: 4, mon: '사회', tue: '도덕', wed: '미술', thu: '국어', fri: '실과' },
  { period: 5, mon: '체육', tue: '영어', wed: '', thu: '동아리', fri: '사회' },
];

const NOTICE_LIST = [
  {
    date: '02/01',
    text:
      '1. 차 조심! 사람 조심! 감기 조심!\n' +
      '2. 수학익힘책 122~123쪽 숙제(내일까지)\n' +
      '3. 다음주 월요일 받아쓰기 15번 시험 공부해오기\n' +
      '4. 색연필, 싸인펜 가져오기\n' +
      '5. 다음주 월요일 현장체험학습',
  },
  {
    date: '01/31',
    text:
      '1. 비 예보 있음. 우산 챙겨오기\n' +
      '2. 국어 34~35쪽 숙제(내일까지)\n' +
      '3. 다음주 월요일 받아쓰기 15번 시험 공부해오기\n' +
      '4. 음악수업 준비물: 리코더',
  },
];

/* ===============================
   타입
================================ */

interface Child {
  email: string;
  username: string;
  phoneNumber: string | null;
  profileImageUrl: string | null;
  accountId: string;
}

export default function ParentDashboard() {
  const navigate = useNavigate();

  const [children, setChildren] = useState<Child[]>([]);
  const [currentChildIdx, setCurrentChildIdx] = useState(0);

  const [noticeIdx, setNoticeIdx] = useState(0);

  const [todaySchedule, setTodaySchedule] = useState<any | null>(null);
  const [futureSchedules, setFutureSchedules] = useState<any[]>([]);

  const currentChild = children[currentChildIdx];

  const parentId = 4; // TODO: 로그인 사용자 기준으로 변경하기
  /* ===============================
     자녀 목록 조회
  ================================ */
  useEffect(() => {
    const fetchChildren = async () => {
      try {
        const res = await apiClient.get(
          `parent/${parentId}/children`
        );
        console.log(res.data);
        setChildren(res.data);
        setCurrentChildIdx(0);
      } catch (err) {
        console.error('자녀 목록 조회 실패', err);
      }
    };

    fetchChildren();
  }, []);

  /* ===============================
     상담 일정 조회
  ================================ */
  useEffect(() => {
    const fetchSchedules = async () => {
      try {
        const res = await apiClient.get(`/schedule?parentId=${parentId}`);
        const data = res.data;

        const parseLocalDate = (dateStr: string) =>
          new Date(dateStr.replace(' ', 'T'));

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const isSameDay = (a: Date, b: Date) =>
          a.getFullYear() === b.getFullYear() &&
          a.getMonth() === b.getMonth() &&
          a.getDate() === b.getDate();

        const todayItem = data.find((item: any) =>
          isSameDay(parseLocalDate(item.scheduledAt), today)
        );

        const futureItems = data.filter((item: any) => {
          const d = parseLocalDate(item.scheduledAt);
          d.setHours(0, 0, 0, 0);
          return d.getTime() > today.getTime();
        });

        setTodaySchedule(todayItem || null);
        setFutureSchedules(futureItems);
      } catch (err) {
        console.error('상담 일정 조회 실패', err);
      }
    };

    fetchSchedules();
  }, []);

  /* ===============================
     자녀 캐러셀
  ================================ */
  const nextChild = () => {
    setCurrentChildIdx((prev) =>
      children.length === 0 ? 0 : (prev + 1) % children.length
    );
  };

  const prevChild = () => {
    setCurrentChildIdx((prev) =>
      children.length === 0
        ? 0
        : (prev - 1 + children.length) % children.length
    );
  };

  return (
    <div className="h-[calc(100vh-100px)] animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full lg:[grid-template-rows:50%_50%]">
        {/* ================= 아이 선택 ================= */}
        <div className="lg:col-span-1 h-full">
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 relative text-center h-full flex flex-col justify-center">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-6">
              My Children
            </h3>

            {!currentChild ? (
              <p className="text-gray-400 text-sm">
                등록된 자녀가 없습니다.
              </p>
            ) : (
              <>
                <div className="flex flex-col items-center">
                  <div className="w-28 h-28 bg-yellow-50 rounded-full flex items-center justify-center text-5xl mb-4 shadow-inner ring-4 ring-white">
                    👦 
                  </div>

                  <h2 className="text-2xl font-extrabold text-gray-900 mb-1">
                    {currentChild.username}
                  </h2>
                  {/* <p className="text-sm text-gray-500">
                    {currentChild.email}
                  </p> */}
                </div>

                {children.length > 1 && (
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
              </>
            )}
          </div>
        </div>

        {/* ================= 시간표 ================= */}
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
                  className="grid grid-cols-6 text-center py-3 border-b"
                >
                  <div className="font-bold text-gray-400">{row.period}</div>
                  {['mon', 'tue', 'wed', 'thu', 'fri'].map((day) => (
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

            <div className="bg-indigo-50 p-5 rounded-2xl border border-indigo-100 mb-4">
              <h4 className="font-bold text-gray-900 mb-1">오늘의 상담</h4>
              {todaySchedule ? (
                <>
                  <p className="text-sm text-gray-600">
                    {todaySchedule.scheduledAt}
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
                <p className="text-sm text-gray-500">
                  오늘 상담이 없습니다.
                </p>
              )}
            </div>

            <div className="bg-gray-50 p-5 rounded-2xl border border-gray-200">
              <h4 className="font-bold text-gray-900 mb-3">예정된 상담</h4>
              {futureSchedules.length === 0 ? (
                <p className="text-sm text-gray-500">
                  예정된 상담이 없습니다.
                </p>
              ) : (
                <ul className="space-y-3">
                  {futureSchedules.map((s) => (
                    <li key={s.scheduleId} className="text-sm">
                      <p className="text-gray-700">{s.scheduledAt}</p>
                      <p className="text-xs text-gray-500">
                        {s.studentName}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>

        {/* ================= 알림장 ================= */}
        <div className="lg:col-span-2 h-full">
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 h-full flex flex-col">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2 mb-4">
              <Bell size={22} className="text-emerald-500" />
              알림장
            </h2>

            <div className="flex-1 overflow-hidden">
              <div
                className="flex transition-transform duration-300"
                style={{ transform: `translateX(${-noticeIdx * 100}%)` }}
              >
                {NOTICE_LIST.map((notice, idx) => (
                  <div
                    key={idx}
                    className="min-w-full bg-gray-50 rounded-2xl p-5 border"
                  >
                    <p className="font-bold mb-2">{notice.date}</p>
                    <p className="whitespace-pre-line">
                      {notice.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
