import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Video, Calendar, Bell, MessageCircle, Star } from 'lucide-react';
import { apiClient } from '@/api/apiClient';
import { noticeApi } from '@/api/noticeApi';
import { getParentSchedules, type ClassSchedule } from '@/api/scheduleApi'; // [수정] import 추가
import studentImg from '@/assets/images/student/남자학생1.png';

// 시간표 더미 데이터
const TIME_TABLE = [
  {
    period: 1,
    mon: '국어',
    tue: '수학',
    wed: '체육',
    thu: '영어',
    fri: '과학',
  },
  {
    period: 2,
    mon: '수학',
    tue: '사회',
    wed: '음악',
    thu: '과학',
    fri: '국어',
  },
  {
    period: 3,
    mon: '영어',
    tue: '과학',
    wed: '미술',
    thu: '체육',
    fri: '수학',
  },
  {
    period: 4,
    mon: '사회',
    tue: '도덕',
    wed: '미술',
    thu: '국어',
    fri: '실과',
  },
  { period: 5, mon: '체육', tue: '영어', wed: '-', thu: '동아리', fri: '사회' },
];

export default function ParentDashboard() {
  const navigate = useNavigate();

  // 아이정보
  const [parentId, setParentId] = useState<number | null>(null);
  const [childId, setChildId] = useState<number | null>(null);
  const [classroomId, setClassroomId] = useState<number | null>(null);

  const [childName, setChildName] = useState<string | null>(null);
  const [grade, setGrade] = useState<number | null>(null);
  const [roomName, setRoomName] = useState<string | null>(null);
  const [studentNumber, setStudentNumber] = useState<number | null>(null);
  const [teacherName, setTeacherName] = useState<string | null>(null);

  // 일정 / 알림장
  const [todayCounseling, setTodayCounseling] = useState<ClassSchedule | null>(
    null,
  ); // [수정] 타입 변경
  const [notices, setNotices] = useState<any[]>([]);
  const [noticeIdx, setNoticeIdx] = useState(0);
  const [startX, setStartX] = useState<number | null>(null);

  // 상담 모달
  const [openModal, setOpenModal] = useState(false);
  const [selectedCounsel, setSelectedCounsel] = useState<any | null>(null);
  const [meetings, setMeetings] = useState<any[]>([]);
  const [meetingsLoading, setMeetingsLoading] = useState(false);

  const openCounselModal = (c: any) => {
    setSelectedCounsel(c);
    setOpenModal(true);
  };

  const closeCounselModal = () => {
    setOpenModal(false);
    setSelectedCounsel(null);
  };

  // API
  useEffect(() => {
    apiClient.get('/familyRelation').then((res) => {
      const d = res.data.data[0];
      setParentId(d.parentId);
      setChildId(d.childId);
      setClassroomId(d.classroomId);
      setChildName(d.childName);
      setGrade(d.grade);
      setRoomName(d.roomName);
      setStudentNumber(d.studentNumber);
      setTeacherName(d.teacherName);
    });
  }, []);

  // 오늘의 상담 일정 조회
  useEffect(() => {
    if (!childId) return;

    const fetchTodaySchedule = async () => {
      const today = new Date().toISOString().split('T')[0]; // "YYYY-MM-DD"
      try {
        // 오늘 날짜의 상담 일정만 조회
        const schedules = await getParentSchedules({
          childId: childId,
          from: today,
          to: today,
          category: 'COUNSELING',
        });

        // 오늘 날짜와 일치하는 첫 번째 상담 일정을 설정
        const todaySchedule = schedules.find((s) => s.date === today);
        setTodayCounseling(todaySchedule || null);
      } catch (error) {
        console.error('오늘의 상담 일정 조회 실패:', error);
      }
    };

    fetchTodaySchedule();
  }, [childId]);

  useEffect(() => {
    if (!childId) return;
    noticeApi.getParentNotices(childId).then((data) => {
      const today = new Date().toISOString().split('T')[0];
      const todayNotices = data.filter((n: any) => n.noticeDate === today);
      setNotices(todayNotices);
      setNoticeIdx(0);
    });
  }, [childId]);

  const fetchMeetings = async (studentId: number) => {
    setMeetingsLoading(true);
    try {
      const { getMeetingsByStudent, getMeetingContent } =
        await import('@/api/diaryApi');
      const result = await getMeetingsByStudent(studentId);

      const formattedMeetings = await Promise.all(
        result.map(async (m) => {
          const content = await getMeetingContent(m.id);

          let summaryText = '(분석 중...)';
          if (content?.firstSummary) {
            summaryText = content.firstSummary;
          } else if (m.memo) {
            summaryText = m.memo;
          }

          return {
            id: m.id,
            date: m.createdAt
              ? new Date(m.createdAt).toLocaleDateString('ko-KR')
              : '',
            type: '학부모',
            method: '화상',
            summary: summaryText,
            secondSummary: content?.secondSummary || null,
            category: content?.firstCategory || m.category,
            secondCategory: content?.secondCategory || null,
            status: content?.firstSummary ? 'COMPLETED' : 'PROCESSING',
          };
        }),
      );
      setMeetings(formattedMeetings);
    } catch (err) {
      console.error('상담 기록 조회 실패:', err);
      setMeetings([]);
    } finally {
      setMeetingsLoading(false);
    }
  };

  useEffect(() => {
    if (!childId) return;
    fetchMeetings(childId);
  }, [childId]);

  // 알림장 스와이프
  const handleStart = (x: number) => setStartX(x);

  const handleEnd = (x: number) => {
    if (startX === null) return;
    const diff = startX - x;
    if (diff > 50 && noticeIdx < notices.length - 1) setNoticeIdx((p) => p + 1);
    if (diff < -50 && noticeIdx > 0) setNoticeIdx((p) => p - 1);
    setStartX(null);
  };

  return (
    <div className="min-h-[calc(100vh-100px)] px-8 py-8 bg-gray-50">
      <div className="mb-10 rounded-[36px] bg-gradient-to-r from-orange-50 via-amber-50 to-orange-100 p-8 ring-1 ring-orange-200 shadow-sm">
        <div className="grid grid-cols-[120px_1fr_auto] gap-8 items-center">
          <div className="w-24 h-24 rounded-full overflow-hidden ring-4 ring-orange-100 shadow-md">
            <img src={studentImg} className="w-full h-full object-cover" />
          </div>

          <div>
            <div className="flex items-center gap-3">
              <p className="text-2xl font-extrabold">{childName}</p>
              <span className="text-xs bg-orange-500 text-white px-3 py-1 rounded-full">
                학생
              </span>
            </div>
            <p className="text-sm mt-1">
              {grade}학년 {roomName} · {studentNumber}번
            </p>
            <p className="text-sm text-gray-600 mt-1">{teacherName} 선생님</p>
          </div>

          <div className="bg-white rounded-2xl px-6 py-4 shadow-md flex items-center gap-6">
            <div>
              <div className="font-bold flex items-center gap-2">
                <Video size={18} className="text-orange-500" />
                오늘의 상담
              </div>
              {todayCounseling ? (
                <div className="text-sm text-gray-600 flex flex-col gap-1 mt-1">
                  <div className="font-bold text-orange-600">
                    {todayCounseling.title}
                  </div>
                  <div className="flex items-center gap-1">
                    <Calendar size={14} />
                    {todayCounseling.startTime} ~ {todayCounseling.endTime}
                  </div>
                </div>
              ) : (
                <div className="text-sm text-gray-400 mt-1">
                  예정된 상담이 없습니다.
                </div>
              )}
            </div>
            {todayCounseling && (
              <button
                onClick={() => navigate('/parent/meeting')}
                className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-xl font-bold"
              >
                입장
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 메인 */}
      <div className="grid grid-cols-[360px_1fr] gap-8">
        {/* 좌측 */}
        <div className="flex flex-col gap-8">
          {/* 알림장 */}
          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <h2 className="font-bold flex items-center gap-2 mb-4">
              <Bell size={18} className="text-orange-500" />
              알림장
            </h2>

            {notices.length === 0 ? (
              <div className="py-12 text-center text-sm text-gray-400">
                등록된 알림장이 없습니다.
              </div>
            ) : (
              <>
                <div
                  className="overflow-hidden select-none"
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
                      <div key={n.noticeId} className="min-w-full px-1">
                        <div className="bg-orange-50 border border-orange-100 rounded-2xl p-5">
                          <p className="font-bold text-sm text-orange-700 mb-2">
                            {n.noticeDate}
                          </p>
                          <p className="text-sm whitespace-pre-line text-gray-700">
                            {n.text}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {notices.length > 1 && (
                  <div className="flex justify-center gap-2 mt-4">
                    {notices.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setNoticeIdx(idx)}
                        className={`w-2.5 h-2.5 rounded-full ${
                          idx === noticeIdx ? 'bg-orange-500' : 'bg-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                )}
              </>
            )}
          </div>

          {/* 시간표 */}
          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <h2 className="font-bold flex items-center gap-2 mb-4">
              <Calendar size={18} className="text-orange-500" />
              시간표
            </h2>

            <div className="grid grid-cols-6 bg-orange-50 rounded-xl py-3 text-center font-bold text-orange-700">
              <div>교시</div>
              <div>월</div>
              <div>화</div>
              <div>수</div>
              <div>목</div>
              <div>금</div>
            </div>

            {TIME_TABLE.map((r) => (
              <div
                key={r.period}
                className="grid grid-cols-6 text-center py-3 border-b last:border-0"
              >
                <div className="font-bold text-gray-400">{r.period}</div>
                <div>{r.mon}</div>
                <div>{r.tue}</div>
                <div>{r.wed}</div>
                <div>{r.thu}</div>
                <div>{r.fri}</div>
              </div>
            ))}
          </div>
        </div>

        {/*  상담 */}
        <div className="bg-white rounded-3xl p-6 shadow-sm flex flex-col gap-5">
          <h2 className="font-bold flex items-center gap-2">
            <MessageCircle size={18} className="text-orange-500" />
            상담 AI 기록
          </h2>

          {meetings.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-gray-400">
              <MessageCircle size={36} className="mb-3" />
              <p className="text-sm font-medium">아직 상담 기록이 없습니다.</p>
            </div>
          ) : (
            meetings.map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  setSelectedCounsel(c);
                  setOpenModal(true);
                }}
                className="border rounded-2xl p-5 shadow-sm hover:border-orange-300 hover:shadow-md text-left"
              >
                <div className="flex gap-2 text-xs mb-3 flex-wrap">
                  <span className="bg-gray-100 px-2 py-1 rounded">
                    {c.date}
                  </span>
                  <span className="bg-blue-50 text-blue-600 px-2 py-1 rounded">
                    {c.type}
                  </span>
                  <span className="bg-purple-50 text-purple-600 px-2 py-1 rounded">
                    {c.method}
                  </span>
                  <span className="bg-orange-50 text-orange-600 px-2 py-1 rounded">
                    {c.category}
                  </span>
                </div>
                <p className="text-base font-medium">
                  {c.category}에 관한 상담 기록
                </p>
              </button>
            ))
          )}
        </div>
      </div>

      {openModal && (
        <div className="fixed inset-0 z-50">
          {/* 배경 오버레이 */}
          <div
            className="absolute inset-0 bg-black/40"
            onClick={closeCounselModal}
          />

          {/* 모달 래퍼 */}
          <div className="relative z-10 flex items-center justify-center min-h-screen">
            {/* 모달 본체 */}
            <div className="bg-white rounded-3xl w-[560px] max-w-[90%] shadow-2xl overflow-hidden">
              {/* ===== 헤더 ===== */}
              <div className="px-6 py-4 border-b flex justify-between items-center">
                <h3 className="font-bold flex items-center gap-2">
                  <Star size={18} className="text-purple-500" />
                  AI 분석 요약
                </h3>
                <button
                  onClick={closeCounselModal}
                  className="text-xl text-gray-500 hover:text-gray-700"
                >
                  ×
                </button>
              </div>

              {/* ===== 본문 ===== */}
              <div className="p-6 max-h-[420px] overflow-y-auto space-y-4">
                {/* 주 카테고리 */}
                <div className="bg-purple-50 border border-purple-100 rounded-2xl p-4">
                  <div className="flex gap-2 mb-2">
                    <span className="text-[10px] bg-purple-100 text-purple-600 px-2 py-0.5 rounded font-bold">
                      주요 주제
                    </span>
                    <span className="font-bold text-sm">
                      {selectedCounsel?.category}
                    </span>
                  </div>
                  <p className="text-sm text-purple-900 leading-relaxed">
                    {selectedCounsel?.summary}
                  </p>
                </div>

                {/* 부 카테고리 */}
                <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4">
                  <div className="flex gap-2 mb-2">
                    <span className="text-[10px] bg-gray-200 text-gray-600 px-2 py-0.5 rounded font-bold">
                      부가 주제
                    </span>
                    <span className="font-bold text-sm">
                      {selectedCounsel?.secondCategory}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {selectedCounsel?.secondSummary}
                  </p>
                </div>
              </div>

              {/* ===== 하단 ===== */}
              <div className="px-6 py-4 border-t flex justify-end">
                <button
                  onClick={closeCounselModal}
                  className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-lg font-bold"
                >
                  확인
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
