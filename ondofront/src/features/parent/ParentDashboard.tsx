import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Video, Calendar, Bell } from 'lucide-react';
import { apiClient } from '@/api/apiClient';

/* ===============================
   더미 시간표
================================ */

const TIME_TABLE = [
  { period: 1, mon: '국어', tue: '수학', wed: '체육', thu: '영어', fri: '과학' },
  { period: 2, mon: '수학', tue: '사회', wed: '음악', thu: '과학', fri: '국어' },
  { period: 3, mon: '영어', tue: '과학', wed: '미술', thu: '체육', fri: '수학' },
  { period: 4, mon: '사회', tue: '도덕', wed: '미술', thu: '국어', fri: '실과' },
  { period: 5, mon: '체육', tue: '영어', wed: '-', thu: '동아리', fri: '사회' },
];

interface Child {
  email: string;
  username: string;
  phoneNumber: string | null;
  profileImageUrl: string | null;
  accountId: string;
}

interface Notice {
  noticeId: number;
  noticeDate: string;
  text: string;
}

export default function ParentDashboard() {
  const navigate = useNavigate();

  /* ===============================
     상태 (전부 유지)
  ================================ */

  const [children, setChildren] = useState<Child[]>([]);
  const [currentChildIdx, setCurrentChildIdx] = useState(0);

  const [todaySchedule, setTodaySchedule] = useState<any | null>(null);

  const [notices, setNotices] = useState<Notice[]>([]);
  const [noticeIdx, setNoticeIdx] = useState(0);

  const [startX, setStartX] = useState<number | null>(null);

  const parentId = 12; // 변경해야 함 !!!!
  const childId = 2;

  const currentChild = children[currentChildIdx];

  /* ===============================
     자녀 목록
  ================================ */

  useEffect(() => {
    apiClient.get('/familyRelation').then((res) => {
      setChildren(res.data);
      setCurrentChildIdx(0);
    });
  }, []);

  /* ===============================
     상담 일정
  ================================ */

  useEffect(() => {
    apiClient.get(`/schedule?parentId=${parentId}`).then((res) => {
      setTodaySchedule(res.data?.[0] ?? null);
    });
  }, []);

  /* ===============================
     알림장
  ================================ */

  useEffect(() => {
    apiClient.get(`/notices/parent/${childId}`).then((res) => {
      setNotices(res.data.slice(0, 5));
      setNoticeIdx(0);
    });
  }, [childId]);

  /* ===============================
     알림장 스와이프 (유지)
  ================================ */

  const handleStart = (x: number) => setStartX(x);

  const handleEnd = (x: number) => {
    if (startX === null) return;

    const diff = startX - x;
    const threshold = 50;

    if (diff > threshold && noticeIdx < notices.length - 1) {
      setNoticeIdx((prev) => prev + 1);
    } else if (diff < -threshold && noticeIdx > 0) {
      setNoticeIdx((prev) => prev - 1);
    }

    setStartX(null);
  };

  /* ===============================
     렌더
  ================================ */

  return (
    <div className="min-h-[calc(100vh-100px)] px-8 py-6 bg-gray-50">

      {/* ===== 상단 영역 ===== */}
      <div className="grid grid-cols-[360px_1fr] gap-6 mb-6">

        {/* ===== 좌측 컬럼 ===== */}
        <div className="flex flex-col gap-4">

          {/* 자녀 카드 */}
          <div className="bg-white rounded-2xl p-5 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center text-xl">
              👦
            </div>
            <div>
              <p className="font-bold">
                {currentChild?.username ?? '자녀 없음'}
              </p>
              <p className="text-sm text-gray-400">반 / 번호</p>
            </div>
          </div>

          {/* ================= 상담 영역 ================= */}
          <div className="bg-white rounded-3xl p-4 lg:p-5 h-full">
            {/* 영역 타이틀 */}
            <div className="flex items-center gap-2 font-bold mb-2">
                <Video size={18} />
                오늘의 상담 일정
              </div>

            {/* 상담 일정 카드 (기존 기능 그대로) */}
            <div className="bg-indigo-50/60 rounded-2xl p-5 shadow-sm border border-indigo-100">
              

              {todaySchedule ? (
            <>
              {/* 이름 + 날짜 한 줄 */}
              <div className="flex items-baseline gap-2">
                {/* <span className="text-lg font-bold text-gray-900">
                  {todaySchedule.studentName}
                </span> */}
                <span className="text-gray-900 flex items-center gap-1">
                  <Calendar size={14} />
                  {todaySchedule.scheduledAt}
                </span>

                </div>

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
      </div>

</div>


        {/* ===== 알림장 (스와이프 유지) ===== */}
        <div className="bg-white rounded-2xl p-6 shadow-sm flex flex-col">
          <h2 className="flex items-center gap-2 font-bold mb-4">
            <Bell size={18} />
            알림장
          </h2>

          {notices.length === 0 ? (
            <p className="text-sm text-gray-400">알림장이 없습니다.</p>
          ) : (
            <>
              <div
                className="flex-1 overflow-hidden select-none"
                style={{ touchAction: 'pan-y' }}
                onTouchStart={(e) => handleStart(e.touches[0].clientX)}
                onTouchEnd={(e) => handleEnd(e.changedTouches[0].clientX)}
                onMouseDown={(e) => handleStart(e.clientX)}
                onMouseUp={(e) => handleEnd(e.clientX)}
              >
                <div
                  className="flex transition-transform duration-300"
                  style={{ transform: `translateX(${-noticeIdx * 100}%)` }}
                >
                  {notices.map((n) => (
                    <div key={n.noticeId} className="min-w-full">
                      <div className="mx-4">
                        <div className="bg-gray-50 rounded-2xl p-5 border">
                          <p className="font-bold mb-2">
                            {n.noticeDate}
                          </p>
                          <p className="whitespace-pre-line text-base leading-relaxed text-gray-700">
                            {n.text}
                          </p>

                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-center gap-2 mt-4">
                {notices.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setNoticeIdx(idx)}
                    className={`w-2.5 h-2.5 rounded-full ${
                      idx === noticeIdx
                        ? 'bg-gray-800'
                        : 'bg-gray-300'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ===== 하단 영역 ===== */}
      <div className="grid grid-cols-[360px_1fr] gap-6 mt-6">

        {/* ===== 왼쪽 빈 영역 ===== */}
        <div className="bg-white rounded-2xl p-6 shadow-sm flex items-center justify-center text-gray-400">
          {/* 나중에 상담요약 / 메모 / 통계 넣을 자리 */}
          빈 영역
        </div>

        {/* ===== 시간표 ===== */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h2 className="flex items-center gap-2 font-bold mb-4">
            <Calendar size={18} />
            시간표
          </h2>

          <div className="grid grid-cols-6 text-center font-bold text-gray-500 bg-gray-50 rounded-xl py-3">
            <div>교시</div>
            <div>월</div>
            <div>화</div>
            <div>수</div>
            <div>목</div>
            <div>금</div>
          </div>

          {TIME_TABLE.map((row) => (
            <div
              key={row.period}
              className="grid grid-cols-6 text-center py-4 border-b last:border-b-0"
            >
              <div className="text-gray-400 font-bold">
                {row.period}
              </div>
              <div>{row.mon}</div>
              <div>{row.tue}</div>
              <div>{row.wed}</div>
              <div>{row.thu}</div>
              <div>{row.fri}</div>
            </div>
          ))}
        </div>
      </div>
    </div>

  );
}
