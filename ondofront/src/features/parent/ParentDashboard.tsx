import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Video, Calendar, Bell, MessageCircle, ChevronRight, ChevronLeft, Star, User } from 'lucide-react';
import { noticeApi } from '@/api/noticeApi';
import { getParentSchedules, type ClassSchedule } from '@/api/scheduleApi';
import { getFamilyRelation, type FamilyRelationResponse } from '@/api/parentApi';
import { getParentDashboard, type ParentDashboardResponse } from '@/api/dashboardApi';

// 시간표 더미 데이터
const TIME_TABLE = [
  { period: 1, mon: '국어', tue: '수학', wed: '체육', thu: '영어', fri: '과학' },
  { period: 2, mon: '수학', tue: '사회', wed: '음악', thu: '과학', fri: '국어' },
  { period: 3, mon: '영어', tue: '과학', wed: '미술', thu: '체육', fri: '수학' },
  { period: 4, mon: '사회', tue: '도덕', wed: '미술', thu: '국어', fri: '실과' },
  { period: 5, mon: '체육', tue: '영어', wed: '-', thu: '동아리', fri: '사회' },
];

export default function ParentDashboard() {
  const navigate = useNavigate();

  // 상태 관리
  const [childId, setChildId] = useState<number | null>(null);
  const [familyInfo, setFamilyInfo] = useState<FamilyRelationResponse | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [dashboardInfo, setDashboardInfo] = useState<ParentDashboardResponse | null>(null);

  // 일정 / 알림장
  const [todayCounseling, setTodayCounseling] = useState<ClassSchedule | null>(null);
  const [isCounselingActive, setIsCounselingActive] = useState(false); // 버튼 활성화 여부
  const [notices, setNotices] = useState<any[]>([]);
  const [noticeIdx, setNoticeIdx] = useState(0);
  const [startX, setStartX] = useState<number | null>(null);

  // 상담 모달
  const [openModal, setOpenModal] = useState(false);
  const [selectedCounsel, setSelectedCounsel] = useState<any | null>(null);
  const [meetings, setMeetings] = useState<any[]>([]);

  const prevNotice = () => {
    if (noticeIdx > 0) setNoticeIdx((p) => p - 1);
  };

  const nextNotice = () => {
    if (noticeIdx < notices.length - 1) setNoticeIdx((p) => p + 1);
  };

  // 1. 가족 관계 조회 (초기 로딩)
  useEffect(() => {
    getFamilyRelation().then((data) => {
      if (data && data.length > 0) {
        // 첫 번째 자녀 정보를 메인으로 사용
        const firstChild = data[0];
        setChildId(firstChild.childId);
        setFamilyInfo(firstChild);
      }
    }).catch(console.error);
  }, []);

  // 2. 자녀 ID 확정 후 상세 데이터 조회
  useEffect(() => {
    if (!childId) return;

    // 대시보드 정보 조회
    getParentDashboard(childId).then(setDashboardInfo).catch(console.error);

    // 알림장 조회
    noticeApi.getParentNotices(childId).then((data) => {
      setNotices(data);
      setNoticeIdx(0);
    });

    // 상담 기록 조회
    fetchMeetings(childId);
  }, [childId]);

  // 3. 상담 일정 조회 및 입장 버튼 활성화 체크 (1분마다 갱신)
  useEffect(() => {
    if (!childId) return;

    const checkSchedule = async () => {
      const now = new Date();
      const today = now.toISOString().split('T')[0];

      try {
        const schedules = await getParentSchedules({
          childId: childId,
          from: today,
          to: today,
          category: 'COUNSELING',
        });

        // 오늘 날짜의 상담 찾기
        const counseling = schedules.find((s) => s.date === today);
        setTodayCounseling(counseling || null);

        if (counseling) {
          // 시간 파싱 (HH:mm 또는 HH:mm:ss)
          const [startH, startM] = counseling.startTime.split(':').map(Number);
          const [endH, endM] = counseling.endTime.split(':').map(Number);

          const startTime = new Date(now);
          startTime.setHours(startH, startM, 0, 0);

          const endTime = new Date(now);
          endTime.setHours(endH, endM, 0, 0);

          // 입장 가능 시간: 시작 5분 전 ~ 종료 시간
          const fiveMinBeforeStart = new Date(startTime.getTime() - 5 * 60000);

          if (now >= fiveMinBeforeStart && now <= endTime) {
            setIsCounselingActive(true);
          } else {
            setIsCounselingActive(false);
          }
        } else {
          setIsCounselingActive(false);
        }
      } catch (error) {
        console.error('상담 일정 조회 실패:', error);
      }
    };

    checkSchedule(); // 최초 실행
    const interval = setInterval(checkSchedule, 60000); // 1분마다 재확인

    return () => clearInterval(interval);
  }, [childId]);


  const fetchMeetings = async (studentId: number) => {
    try {
      const { getMeetingsByStudent, getMeetingContent } = await import('@/api/diaryApi');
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
            date: m.createdAt ? new Date(m.createdAt).toLocaleDateString('ko-KR') : '',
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
    }
  };

  // 알림장 스와이프
  const handleStart = (x: number) => setStartX(x);
  const handleEnd = (x: number) => {
    if (startX === null) return;
    const diff = startX - x;
    if (diff > 50 && noticeIdx < notices.length - 1) setNoticeIdx((p) => p + 1);
    if (diff < -50 && noticeIdx > 0) setNoticeIdx((p) => p - 1);
    setStartX(null);
  };

  const closeCounselModal = () => {
    setOpenModal(false);
    setSelectedCounsel(null);
  };

  return (
    <div className="min-h-[calc(100vh-100px)] px-8 py-8 bg-gray-50">
      <div className="mb-10 rounded-[36px] bg-gradient-to-r from-orange-50 via-amber-50 to-orange-100 p-8 ring-1 ring-orange-200 shadow-sm">
        <div className="grid grid-cols-[120px_1fr_auto] gap-8 items-center">

          {/* 프로필 이미지 영역 */}
          <div className="w-24 h-24 rounded-full overflow-hidden ring-4 ring-orange-100 shadow-md bg-white flex items-center justify-center">
            {familyInfo?.profileImageUrl ? (
              <img src={familyInfo.profileImageUrl} className="w-full h-full object-cover" alt="학생 프로필" />
            ) : (
              // 이미지가 없을 경우 보여줄 기본 아이콘
              <User size={40} className="text-orange-200" />
            )}
          </div>

          {/* 학생 정보 영역 */}
          <div>
            <div className="flex items-center gap-3">
              <p className="text-2xl font-extrabold">{familyInfo?.childName || '학생'}</p>
              <span className="text-xs bg-orange-500 text-white px-3 py-1 rounded-full">
                학생
              </span>
            </div>
            <p className="text-sm mt-1">
              {familyInfo?.roomName} {familyInfo?.studentNumber}번
            </p>
            <p className="text-sm text-gray-600 mt-1">{familyInfo?.teacherName} 선생님</p>
          </div>

          {/* 오늘의 상담 카드 */}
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
                  {/* 입장 전 안내 메시지 */}
                  {!isCounselingActive && (
                    <div className="text-xs text-orange-400 font-medium">
                      * 입장 가능: 시작 5분 전부터
                    </div>
                  )}
                </div>
              ) : (
                // 상담이 없을 때 메시지
                <div className="text-sm text-gray-400 mt-1">
                  예정된 상담이 없습니다.
                </div>
              )}
            </div>

            {/* 입장 버튼: 상담이 있고 + 활성화 시간에만 노출 */}
            {todayCounseling && isCounselingActive && (
              <button
                onClick={() => navigate('/parent/meeting')}
                className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2 rounded-xl font-bold transition-colors animate-pulse"
              >
                입장
              </button>
            )}

            {/* 상담은 있지만 시간이 아닐 경우 비활성화 버튼 */}
            {todayCounseling && !isCounselingActive && (
              <button
                disabled
                className="bg-gray-100 text-gray-400 px-5 py-2 rounded-xl font-bold cursor-not-allowed border border-gray-200"
              >
                대기
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 메인 콘텐츠 그리드 */}
      <div className="grid grid-cols-[360px_1fr] gap-8">

        {/* 좌측 패널: 알림장 & 시간표 */}
        <div className="flex flex-col gap-8">

          {/* 알림장 */}
          <div className="bg-white rounded-3xl p-6 shadow-sm">

            {/* 제목 + 우측 버튼 한 줄 정렬 */}
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-bold flex items-center gap-2">
                <Bell size={18} className="text-orange-500" />
                알림장
              </h2>

              {notices.length > 1 && (
                <div className="flex gap-2">
                  <button onClick={prevNotice} className="p-1 rounded hover:bg-gray-100">
                    <ChevronLeft size={20} />
                  </button>
                  <button onClick={nextNotice} className="p-1 rounded hover:bg-gray-100">
                    <ChevronRight size={20} />
                  </button>
                </div>
              )}
            </div>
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
                        <div className="bg-orange-50 border border-orange-100 rounded-2xl p-5 min-h-[120px]">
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

              </>
            )}
          </div>

          {/* 시간표 */}
          <div className="bg-white rounded-3xl p-6 shadow-sm">
            <h2 className="font-bold flex items-center gap-2 mb-4">
              <Calendar size={18} className="text-orange-500" />
              시간표
            </h2>

            <div className="grid grid-cols-6 bg-orange-50 rounded-xl py-3 text-center font-bold text-orange-700 text-sm">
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
                className="grid grid-cols-6 text-center py-3 border-b last:border-0 text-sm"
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

        {/* 우측 패널: 상담 AI 기록 */}
        <div className="bg-white rounded-3xl p-6 shadow-sm flex flex-col gap-5">
          <h2 className="font-bold flex items-center gap-2">
            <MessageCircle size={18} className="text-orange-500" />
            상담 AI 기록
          </h2>

          <div className="flex-1 overflow-y-auto max-h-[600px] space-y-4 pr-2 custom-scrollbar">
            {meetings.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 text-center text-gray-400">
                <MessageCircle size={48} className="mb-4 opacity-50" />
                <p className="text-base font-medium">아직 상담 기록이 없습니다.</p>
              </div>
            ) : (
              meetings.map((c) => (
                <button
                  key={c.id}
                  onClick={() => {
                    setSelectedCounsel(c);
                    setOpenModal(true);
                  }}
                  className="w-full border border-gray-100 rounded-2xl p-5 shadow-sm hover:border-orange-300 hover:shadow-md hover:bg-orange-50/30 text-left transition-all duration-200"
                >
                  <div className="flex gap-2 text-xs mb-3 flex-wrap">
                    <span className="bg-gray-100 text-gray-600 px-2 py-1 rounded font-medium">
                      {c.date}
                    </span>
                    <span className="bg-blue-50 text-blue-600 px-2 py-1 rounded font-medium">
                      {c.type}
                    </span>
                    <span className="bg-purple-50 text-purple-600 px-2 py-1 rounded font-medium">
                      {c.method}
                    </span>
                    <span className="bg-orange-50 text-orange-600 px-2 py-1 rounded font-medium">
                      {c.category}
                    </span>
                  </div>
                  <p className="text-lg font-bold text-gray-800">
                    {c.category}에 관한 상담 기록
                  </p>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-1">
                    {c.summary}
                  </p>
                </button>
              ))
            )}
          </div>
        </div>
      </div>

      {/* 상담 상세 모달 */}
      {openModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity"
            onClick={closeCounselModal}
          />
          <div className="relative z-10 bg-white rounded-[32px] w-full max-w-lg shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-8 py-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="font-bold text-xl flex items-center gap-2 text-gray-800">
                <Star size={24} className="text-purple-500 fill-purple-500" />
                AI 분석 요약
              </h3>
              <button
                onClick={closeCounselModal}
                className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
              >
                ×
              </button>
            </div>

            <div className="p-8 max-h-[60vh] overflow-y-auto space-y-6 custom-scrollbar">
              <div className="bg-purple-50 border border-purple-100 rounded-2xl p-6 relative">
                <div className="flex gap-2 mb-3 relative z-10">
                  <span className="text-xs bg-purple-100 text-purple-700 px-2.5 py-1 rounded-md font-bold tracking-tight">
                    주요 주제
                  </span>
                  <span className="font-bold text-purple-900 text-lg">
                    {selectedCounsel?.category}
                  </span>
                </div>
                <p className="text-base text-purple-900 leading-relaxed relative z-10">
                  {selectedCounsel?.summary}
                </p>
              </div>

              {selectedCounsel?.secondCategory && (
                <div className="bg-gray-50 border border-gray-100 rounded-2xl p-6">
                  <div className="flex gap-2 mb-3">
                    <span className="text-xs bg-gray-200 text-gray-600 px-2.5 py-1 rounded-md font-bold tracking-tight">
                      부가 주제
                    </span>
                    <span className="font-bold text-gray-800 text-lg">
                      {selectedCounsel?.secondCategory}
                    </span>
                  </div>
                  <p className="text-base text-gray-700 leading-relaxed">
                    {selectedCounsel?.secondSummary}
                  </p>
                </div>
              )}
            </div>

            <div className="px-8 py-6 border-t border-gray-100 flex justify-end bg-gray-50/50">
              <button
                onClick={closeCounselModal}
                className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-orange-200 transition-all hover:shadow-orange-300 active:scale-95"
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}