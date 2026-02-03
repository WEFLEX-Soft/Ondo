import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '@/api/apiClient';
import {
  X,
  Bell,
  List,
  ChevronRight,
  ChevronLeft,
  Video,
  Clock,
  Phone,
  Plus,
  Calendar as CalendarIcon,
  MoreHorizontal,
  AlertCircle,
  Brain,
  MessageCircle,
  PenLine,
  FileText,
  Search,
} from 'lucide-react';

// --- 타입 정의 ---
interface Student {
  studentId: number;
  name: string;
  imgUrl?: string;
}

interface TeacherHomeData {
  classTemperature: number;
  students: Student[];
}

// 더미 데이터: AI 분석
const HIGH_RISK_STUDENTS = [
  {
    id: 1,
    name: '김민수',
    temp: 39.5,
    status: 'danger',
    summary:
      '최근 일기에서 "싸움", "짜증" 단어 빈도 30% 증가. 친구 관계 고민이 감지됩니다.',
    keywords: ['교우관계', '공격성', '스트레스'],
  },
  {
    id: 2,
    name: '이서연',
    temp: 37.8,
    status: 'warning',
    summary:
      '수업 시간에 멍하니 있는 시간이 늘었고, 일기에 "피곤", "잠" 언급이 많습니다.',
    keywords: ['건강', '수면부족', '무기력'],
  },
  {
    id: 3,
    name: '최지호',
    temp: 38.2,
    status: 'danger',
    summary:
      '최근 등교 시간이 늦어지고 있으며, 일기 내용이 매우 짧아지고 감정 표현이 줄어들었습니다.',
    keywords: ['우울', '무기력', '생활습관'],
  },
];

// 더미 데이터: 일정
const MOCK_SCHEDULES: Record<string, any[]> = {
  '2': [
    {
      id: 1,
      time: '09:00',
      title: '전체 교직원 회의',
      type: '행사',
      desc: '학사 일정 논의',
    },
    {
      id: 2,
      time: '13:30',
      title: '공개 수업 (과학)',
      type: '수업',
      desc: '3단원 배추흰나비 관찰',
    },
    {
      id: 4,
      time: '14:00',
      title: '김철수 학부모 상담',
      type: '상담',
      desc: '화상 상담',
    },
    {
      id: 5,
      time: '15:30',
      title: '이영희 학부모 상담',
      type: '상담',
      desc: '방문 상담',
    },
    {
      id: 6,
      time: '16:00',
      title: '박민수 학부모 상담',
      type: '상담',
      desc: '전화 상담',
    },
  ],
  '3': [
    {
      id: 3,
      time: '15:00',
      title: '방과후 수업 참관',
      type: '장학',
      desc: '컴퓨터교실 참관',
    },
  ],
};

// 더미 데이터: 공지사항 목록
const MOCK_NOTICES = [
  {
    id: 1,
    title: '이번 주 준비물 안내 (줄넘기)',
    date: '2026.02.02',
    views: 24,
  },
  { id: 2, title: '학부모 총회 일정 변경 안내', date: '2026.02.01', views: 45 },
  { id: 3, title: '3월 급식 식단표', date: '2026.01.30', views: 52 },
];

// 더미 데이터: 일기 미작성 학생
const UNWRITTEN_DIARY_STUDENTS = [
  { id: 1, name: '최우식', imgUrl: '' },
  { id: 2, name: '박서준', imgUrl: '' },
  { id: 3, name: '김다미', imgUrl: '' },
  { id: 4, name: '권나라', imgUrl: '' },
  { id: 5, name: '장기용', imgUrl: '' },
];

export default function TeacherDashboard() {
  const navigate = useNavigate();

  // --- 상태 관리 ---
  const [isLoading, setIsLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<TeacherHomeData | null>(
    null,
  );
  const [currentTime, setCurrentTime] = useState(new Date());

  // 일정 관련 상태
  const [selectedDate, setSelectedDate] = useState<string>('2');
  const [isAddScheduleOpen, setIsAddScheduleOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newSchedule, setNewSchedule] = useState({
    title: '',
    time: '',
    type: '업무',
    desc: '',
  });
  // 강제 리렌더링을 위한 상태 (객체 내부 변경 감지용)
  const [, setTick] = useState(0);

  // 카드 뒤집기 상태 (여러 장 가능하도록 Set 사용)
  const [flippedCardIds, setFlippedCardIds] = useState<Set<number>>(new Set());

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -200, behavior: 'smooth' });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 200, behavior: 'smooth' });
    }
  };

  // --- 모달 상태 관리 ---
  // 1. 공지사항 작성 모달
  const [isWriteNoticeOpen, setIsWriteNoticeOpen] = useState(false);
  // 2. 공지사항 목록 모달
  const [isNoticeListOpen, setIsNoticeListOpen] = useState(false);

  // --- 시계 ---
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // --- 데이터 패칭 ---
  useEffect(() => {
    setTimeout(() => {
      setDashboardData({ students: [], classTemperature: 36.5 });
      setIsLoading(false);
    }, 500);
  }, []);

  const handleDateClick = (dateStr: string) => setSelectedDate(dateStr);

  const openAddModal = () => {
    setIsEditMode(false);
    setNewSchedule({ title: '', time: '', type: '업무', desc: '' });
    setIsAddScheduleOpen(true);
  };

  const openEditModal = (schedule: any) => {
    setIsEditMode(true);
    setEditingId(schedule.id);
    setNewSchedule({
      title: schedule.title,
      time: schedule.time,
      type: schedule.type,
      desc: schedule.desc || '',
    });
    setIsAddScheduleOpen(true);
  };

  const handleSaveSchedule = () => {
    if (!MOCK_SCHEDULES[selectedDate]) MOCK_SCHEDULES[selectedDate] = [];

    if (isEditMode && editingId) {
      // 수정
      const list = MOCK_SCHEDULES[selectedDate];
      const idx = list.findIndex((item) => item.id === editingId);
      if (idx !== -1) {
        list[idx] = {
          ...list[idx],
          title: newSchedule.title,
          time: newSchedule.time || '12:00',
          type: newSchedule.type,
          desc: newSchedule.desc,
        };
      }
    } else {
      // 추가
      MOCK_SCHEDULES[selectedDate].push({
        id: Date.now(),
        time: newSchedule.time || '12:00',
        title: newSchedule.title,
        type: newSchedule.type,
        desc: newSchedule.desc,
      });
    }
    
    // 시간순 정렬
    MOCK_SCHEDULES[selectedDate].sort((a, b) => a.time.localeCompare(b.time));

    setIsAddScheduleOpen(false);
    setTick((prev) => prev + 1); // 강제 리렌더링
  };

  const handleDeleteSchedule = (id: number) => {
    if (confirm('이 일정을 삭제하시겠습니까?')) {
      MOCK_SCHEDULES[selectedDate] = MOCK_SCHEDULES[selectedDate].filter(
        (item) => item.id !== id,
      );
      setTick((prev) => prev + 1);
    }
  };

  const toggleFlip = (id: number) => {
    setFlippedCardIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) {
        newSet.delete(id);
      } else {
        newSet.add(id);
      }
      return newSet;
    });
  };

  if (isLoading)
    return (
      <div className="flex h-screen items-center justify-center">
        로딩 중...
      </div>
    );
  if (!dashboardData) return null;

  const weekDates = [
    { day: '일', date: '1' },
    { day: '월', date: '2' },
    { day: '화', date: '3' },
    { day: '수', date: '4' },
    { day: '목', date: '5' },
    { day: '금', date: '6' },
    { day: '토', date: '7' },
  ];

  const currentScheduleList = MOCK_SCHEDULES[selectedDate] || [];

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6 bg-gray-50 min-h-screen font-sans">
      {/* 상단 헤더 */}
      <div className="flex justify-between items-start px-2">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            안녕하세요, 차지윤 선생님!
          </h1>
          <p className="text-gray-500 mt-1">
            오늘도 아이들과 따뜻한 하루 보내세요 ☀️
          </p>
        </div>
        <div className="text-sm font-medium text-gray-600 bg-white px-5 py-2.5 rounded-full shadow-sm border flex items-center gap-3">
          <span className="flex items-center gap-1.5 text-gray-500">
            <CalendarIcon size={16} />
            {currentTime.toLocaleDateString('ko-KR', {
              month: 'long',
              day: 'numeric',
              weekday: 'short',
            })}
          </span>
          <div className="w-[1px] h-4 bg-gray-300"></div>
          <span className="flex items-center gap-1.5 text-gray-800 font-bold tabular-nums">
            <Clock size={16} />
            {currentTime.toLocaleTimeString('ko-KR', {
              hour12: true,
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            })}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 좌측 컬럼: 일정 및 공지사항 */}
        <div className="lg:col-span-8 space-y-6">
          {/* 이번 주 일정 */}
          <div className="bg-white rounded-[32px] p-6 shadow-sm border border-gray-100 flex flex-col h-[400px]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="bg-orange-100 p-2 rounded-lg text-orange-600">
                  <CalendarIcon size={20} />
                </div>
                <h3 className="text-lg font-bold text-gray-800">이번 주 일정</h3>
              </div>
              <button
                onClick={openAddModal}
                className="flex items-center gap-1 text-xs font-bold text-gray-500 hover:bg-gray-100 px-2 py-1.5 rounded-lg transition-colors"
              >
                <Plus size={14} /> 일정 추가
              </button>
            </div>

            <div className="flex justify-between items-start border-b border-gray-100 pb-3 mb-4">
              {weekDates.map((item) => {
                const isActive = selectedDate === item.date;
                const hasEvent = MOCK_SCHEDULES[item.date]?.length > 0;
                return (
                  <div
                    key={item.date}
                    onClick={() => handleDateClick(item.date)}
                    className="flex flex-col items-center gap-1 cursor-pointer group flex-1"
                  >
                    <span
                      className={`text-[11px] font-medium ${isActive ? 'text-orange-500' : 'text-gray-400 group-hover:text-gray-600'}`}
                    >
                      {item.day}
                    </span>
                    <div
                      className={`w-8 h-8 flex items-center justify-center rounded-full text-sm font-bold transition-all ${isActive ? 'bg-orange-500 text-white shadow-md shadow-orange-200 transform -translate-y-0.5' : 'bg-gray-50 text-gray-700 group-hover:bg-gray-100'}`}
                    >
                      {item.date}
                    </div>
                    <div
                      className={`w-1 h-1 rounded-full transition-all ${hasEvent ? 'bg-blue-400' : 'bg-transparent'}`}
                    ></div>
                  </div>
                );
              })}
            </div>

            <div className="h-[320px] space-y-2 overflow-y-auto custom-scrollbar px-4 pr-2">
              {currentScheduleList.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-gray-400 py-8">
                  <CalendarIcon size={32} className="mb-2 opacity-20" />
                  <p className="text-sm">등록된 일정이 없습니다.</p>
                </div>
              ) : (
                currentScheduleList.map((schedule, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 p-3 rounded-2xl bg-gray-50 border border-gray-100 hover:border-blue-200 transition-colors group relative"
                  >
                    <div className="flex-shrink-0 text-center w-16 border-r border-gray-200 pr-4">
                      <span className="block text-[10px] text-gray-500 font-medium">
                        {parseInt(schedule.time.split(':')[0]) < 12
                          ? 'AM'
                          : 'PM'}
                      </span>
                      <span className="block text-sm font-bold text-gray-800">
                        {schedule.time}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0 pl-2">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span
                          className={`flex-shrink-0 px-1.5 py-0.5 rounded text-[9px] font-bold ${
                            schedule.type === '행사'
                              ? 'bg-blue-100 text-blue-600'
                              : schedule.type === '수업'
                                ? 'bg-green-100 text-green-600'
                                : schedule.type === '상담'
                                  ? 'bg-purple-100 text-purple-600'
                                  : 'bg-gray-200 text-gray-600'
                          }`}
                        >
                          {schedule.type}
                        </span>
                        <h4 className="font-bold text-gray-800 text-sm truncate group-hover:text-blue-600 transition-colors">
                          {schedule.title}
                        </h4>
                      </div>
                      <p className="text-[11px] text-gray-500 truncate">
                        {schedule.desc}
                      </p>
                    </div>

                    {/* 액션 버튼들 */}
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {schedule.type === '상담' && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate('/teacher/meeting');
                          }}
                          className="px-2 py-1 bg-white border border-purple-200 text-purple-600 rounded-lg text-[10px] font-bold hover:bg-purple-50 transition-colors shadow-sm"
                        >
                          상담 입장
                        </button>
                      )}
                      
                      <div className="flex items-center gap-1 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                         <button
                            onClick={(e) => {
                              e.stopPropagation();
                              openEditModal(schedule);
                            }}
                            className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600"
                            title="수정"
                          >
                            <PenLine size={14} />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteSchedule(schedule.id);
                            }}
                            className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500"
                            title="삭제"
                          >
                            <X size={14} />
                          </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* 공지사항 (작성 + 목록) */}
          <div className="flex gap-4">
            <button
              onClick={() => setIsWriteNoticeOpen(true)}
              className="flex-1 bg-white hover:bg-blue-50/50 rounded-[28px] p-5 shadow-sm border border-gray-100 flex items-center justify-between transition-all group"
            >
              <div className="text-left">
                <h3 className="text-lg font-bold text-gray-800 group-hover:text-blue-600">
                  공지사항 작성
                </h3>
                <p className="text-xs text-gray-400 mt-1">
                  알림장/가정통신문 쓰기
                </p>
              </div>
              <div className="w-12 h-12 bg-blue-100/50 rounded-full flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
                <PenLine size={24} />
              </div>
            </button>

            <button
              onClick={() => setIsNoticeListOpen(true)}
              className="flex-1 bg-white hover:bg-gray-50 rounded-[28px] p-5 shadow-sm border border-gray-100 flex items-center justify-between transition-all group"
            >
              <div className="text-left">
                <h3 className="text-lg font-bold text-gray-800">
                  이번 주 공지사항
                </h3>
                <p className="text-xs text-gray-400 mt-1">
                  발송된 내역 확인하기
                </p>
              </div>
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-gray-600 group-hover:scale-110 transition-transform">
                <List size={24} />
              </div>
            </button>
          </div>
        </div>

        {/* 우측 컬럼: 집중 케어 및 일기 미작성 */}
        <div className="lg:col-span-4 space-y-1">
          {/* 오늘의 집중 케어 */}
          <div className="relative">
            <div className="px-1 mb-2">
              <div className="flex items-center gap-2">
                <AlertCircle className="text-red-500" size={18} />
                <h3 className="text-base font-bold text-gray-800">
                  오늘의 집중 케어
                </h3>
              </div>
              <p className="text-[10px] text-gray-400 mt-1 pl-0.5">
                온도는 학생들의 일기 내용을 바탕으로 AI가 분석한 감정 온도입니다.
              </p>
            </div>

            <div className="relative group">
              {/* 왼쪽 스크롤 버튼 */}
              <button
                onClick={scrollLeft}
                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-white/80 backdrop-blur-sm rounded-full shadow-md flex items-center justify-center text-gray-600 hover:bg-white hover:text-gray-900 transition-all opacity-0 group-hover:opacity-100 disabled:opacity-0"
                style={{ marginLeft: '-10px' }}
              >
                <ChevronLeft size={18} />
              </button>

              <div
                ref={scrollContainerRef}
                className="flex gap-6 overflow-x-auto pb-10 pt-4 px-6 -mx-6 snap-x snap-mandatory scroll-smooth"
                style={{ scrollbarWidth: 'none' }}
              >
                {HIGH_RISK_STUDENTS.length === 0 ? (
                  <div className="w-[180px] h-[240px] shrink-0 bg-white rounded-[20px] p-4 shadow-xl border border-gray-100 flex flex-col items-center justify-center text-center snap-center">
                    <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-3">
                      <span className="text-2xl">😊</span>
                    </div>
                    <h4 className="text-sm font-bold text-gray-800">
                      모두 안전해요!
                    </h4>
                    <p className="text-xs text-gray-500 mt-1 leading-tight">
                      특이 사항이 발견된<br />
                      학생이 없습니다.
                    </p>
                  </div>
                ) : (
                  HIGH_RISK_STUDENTS.map((student) => {
                    const isFlipped = flippedCardIds.has(student.id);
                    const bgClass =
                      student.status === 'danger'
                        ? 'bg-red-500'
                        : 'bg-orange-400';
                    const shadowClass =
                      student.status === 'danger'
                        ? 'shadow-red-200/50'
                        : 'shadow-orange-200/50';

                    return (
                      <div
                        key={student.id}
                        onClick={() => toggleFlip(student.id)}
                        className="relative w-[180px] h-[240px] shrink-0 cursor-pointer group/card perspective-1000 snap-center"
                        style={{ perspective: '1000px' }}
                      >
                        <div
                          className={`relative w-full h-full duration-500 preserve-3d transition-all ${isFlipped ? 'rotate-y-180' : ''}`}
                          style={{
                            transformStyle: 'preserve-3d',
                            transform: isFlipped
                              ? 'rotateY(180deg)'
                              : 'rotateY(0deg)',
                          }}
                        >
                          {/* 앞면: 3:4 증명사진 스타일 */}
                          <div
                            className={`absolute inset-0 w-full h-full backface-hidden rounded-[20px] p-4 text-white shadow-2xl ${shadowClass} ${bgClass} flex flex-col justify-between`}
                            style={{ backfaceVisibility: 'hidden' }}
                          >
                            <div className="flex justify-between items-start">
                              <div className="bg-white/20 backdrop-blur-md px-2 py-0.5 rounded-full text-[9px] font-bold flex items-center gap-1">
                                <Brain size={10} /> AI
                              </div>
                              <div className="text-lg font-bold">
                                {student.temp}°C
                              </div>
                            </div>
                            <div className="text-center">
                              <div className="w-24 h-24 mx-auto bg-gray-200/50 rounded-xl flex items-center justify-center mb-2 overflow-hidden border border-white/30">
                                {/* 나중에 학생 이미지가 들어갈 공간 */}
                                <span className="text-2xl opacity-50">👤</span>
                              </div>
                              <h4 className="text-base font-bold">
                                {student.name}
                              </h4>
                              <p className="text-[10px] opacity-80 mt-0.5">
                                상세 분석 보기
                              </p>
                            </div>
                          </div>
                          {/* 뒷면 */}
                          <div
                            className="absolute inset-0 w-full h-full backface-hidden rounded-[20px] bg-white p-4 shadow-xl border border-gray-100 flex flex-col justify-between"
                            style={{
                              backfaceVisibility: 'hidden',
                              transform: 'rotateY(180deg)',
                            }}
                          >
                            <div>
                              <div className="flex items-center justify-between mb-2">
                                <h4 className="text-sm font-bold text-gray-800 truncate">
                                  {student.name}
                                </h4>
                                <span
                                  className={`text-[10px] font-bold ${student.status === 'danger' ? 'text-red-500' : 'text-orange-500'}`}
                                >
                                  {student.temp}°C
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-1 mb-2">
                                {student.keywords.map((k) => (
                                  <span
                                    key={k}
                                    className="px-1.5 py-0.5 bg-gray-100 rounded text-[9px] text-gray-600"
                                  >
                                    #{k}
                                  </span>
                                ))}
                              </div>
                              <p className="text-[11px] text-gray-600 leading-tight bg-gray-50 p-2 rounded-lg border border-gray-100 line-clamp-4">
                                "{student.summary}"
                              </p>
                            </div>
                            <button className="w-full py-1.5 bg-gray-900 text-white rounded-lg text-[10px] font-bold hover:bg-black transition-colors">
                              학생 정보
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* 오른쪽 스크롤 버튼 */}
              <button
                onClick={scrollRight}
                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-white/80 backdrop-blur-sm rounded-full shadow-md flex items-center justify-center text-gray-600 hover:bg-white hover:text-gray-900 transition-all opacity-0 group-hover:opacity-100 disabled:opacity-0"
                style={{ marginRight: '-10px' }}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          {/* 일기 미작성 학생 */}
          <div className="bg-white rounded-[24px] p-5 shadow-sm border border-gray-100 flex flex-col h-[280px] -mt-2">
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-gray-800">
                  일기 미작성 학생
                </h3>
                <span className="bg-gray-100 text-gray-600 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {UNWRITTEN_DIARY_STUDENTS.length}
                </span>
              </div>
            </div>

            <div className="h-[150px] space-y-2 overflow-y-auto custom-scrollbar pr-1">
              {UNWRITTEN_DIARY_STUDENTS.length > 0 ? (
                UNWRITTEN_DIARY_STUDENTS.map((student) => (
                  <div
                    key={student.id}
                    className="flex items-center justify-between p-2 bg-gray-50/50 rounded-xl border border-transparent hover:border-blue-100 hover:bg-white transition-all"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-7 h-7 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 text-[10px] font-bold">
                        {student.name[0]}
                      </div>
                      <span className="font-bold text-gray-700 text-xs">
                        {student.name}
                      </span>
                    </div>
                    <button className="text-[10px] font-bold text-blue-500 hover:text-blue-700 bg-blue-50/50 hover:bg-blue-100 px-2 py-1 rounded-md transition-colors">
                      알림
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-center text-gray-400 py-6 text-xs">
                  모두 작성했습니다! 🎉
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* -------------------- 모달 영역 -------------------- */}

      {/* 일정 추가/수정 모달 */}
      {isAddScheduleOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-md p-6 rounded-[24px] shadow-2xl">
            <div className="flex justify-between items-center mb-5 border-b pb-3">
              <h3 className="text-xl font-bold">
                {isEditMode ? '일정 수정' : '새 일정 추가'} ({selectedDate}일)
              </h3>
              <button onClick={() => setIsAddScheduleOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  일정 제목
                </label>
                <input
                  type="text"
                  className="w-full p-3 bg-gray-50 rounded-xl border focus:border-orange-400 outline-none"
                  placeholder="예: 학부모 총회"
                  value={newSchedule.title}
                  onChange={(e) =>
                    setNewSchedule({ ...newSchedule, title: e.target.value })
                  }
                />
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="block text-sm font-bold text-gray-700 mb-1">
                    시간
                  </label>
                  <input
                    type="time"
                    className="w-full p-3 bg-gray-50 rounded-xl border focus:border-orange-400 outline-none"
                    value={newSchedule.time}
                    onChange={(e) =>
                      setNewSchedule({ ...newSchedule, time: e.target.value })
                    }
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-bold text-gray-700 mb-1">
                    분류
                  </label>
                  <select
                    className="w-full p-3 bg-gray-50 rounded-xl border focus:border-orange-400 outline-none"
                    value={newSchedule.type}
                    onChange={(e) =>
                      setNewSchedule({ ...newSchedule, type: e.target.value })
                    }
                  >
                    <option value="업무">업무</option>
                    <option value="수업">수업</option>
                    <option value="행사">행사</option>
                    <option value="상담">상담</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-bold text-gray-700 mb-1">
                  세부 내용
                </label>
                <textarea
                  className="w-full p-3 bg-gray-50 rounded-xl border focus:border-orange-400 outline-none resize-none h-24"
                  placeholder="일정 상세 내용을 입력하세요."
                  value={newSchedule.desc}
                  onChange={(e) =>
                    setNewSchedule({ ...newSchedule, desc: e.target.value })
                  }
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-8">
              <button
                onClick={() => setIsAddScheduleOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-gray-100 font-bold text-gray-600"
              >
                취소
              </button>
              <button
                onClick={handleSaveSchedule}
                className="px-5 py-2.5 rounded-xl bg-orange-500 text-white font-bold hover:bg-orange-600"
              >
                {isEditMode ? '수정하기' : '추가하기'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 공지사항 작성 모달 */}
      {isWriteNoticeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-xl p-8 rounded-[32px] shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <PenLine className="text-blue-500" />
                <h3 className="text-2xl font-bold text-gray-800">
                  공지사항 작성
                </h3>
              </div>
              <button
                onClick={() => setIsWriteNoticeOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <X />
              </button>
            </div>
            <div className="space-y-4">
              <input
                type="text"
                placeholder="제목을 입력하세요"
                className="w-full p-4 bg-gray-50 rounded-xl border focus:ring-2 focus:ring-blue-200 outline-none font-bold text-lg"
              />
              <textarea
                className="w-full h-48 bg-gray-50 rounded-xl p-4 resize-none focus:outline-none focus:ring-2 focus:ring-blue-200"
                placeholder="내용을 입력하세요..."
              />
              <div className="flex gap-2">
                <label className="flex items-center gap-2 cursor-pointer bg-gray-50 px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100">
                  <input type="checkbox" className="accent-blue-500 w-4 h-4" />{' '}
                  중요 공지
                </label>
                <label className="flex items-center gap-2 cursor-pointer bg-gray-50 px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100">
                  <input
                    type="checkbox"
                    className="accent-blue-500 w-4 h-4"
                    defaultChecked
                  />{' '}
                  앱 푸시 알림 전송
                </label>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-8">
              <button
                onClick={() => setIsWriteNoticeOpen(false)}
                className="px-6 py-3 rounded-xl bg-gray-100 font-medium hover:bg-gray-200"
              >
                취소
              </button>
              <button
                onClick={() => setIsWriteNoticeOpen(false)}
                className="px-6 py-3 rounded-xl bg-blue-500 text-white font-bold hover:bg-blue-600 shadow-lg shadow-blue-200"
              >
                작성 완료
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 이번주 공지사항 목록 모달 */}
      {isNoticeListOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-lg p-8 rounded-[32px] shadow-2xl">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2">
                <List className="text-gray-800" />
                <h3 className="text-2xl font-bold text-gray-800">
                  이번 주 발송 내역
                </h3>
              </div>
              <button
                onClick={() => setIsNoticeListOpen(false)}
                className="p-2 hover:bg-gray-100 rounded-full"
              >
                <X />
              </button>
            </div>

            <div className="space-y-3 max-h-[400px] overflow-y-auto custom-scrollbar">
              {MOCK_NOTICES.map((notice) => (
                <div
                  key={notice.id}
                  className="p-4 rounded-2xl bg-gray-50 border border-gray-100 hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-bold text-gray-800">{notice.title}</h4>
                    <span className="text-xs text-gray-400">{notice.date}</span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <FileText size={14} /> 가정통신문
                    </span>
                    <span className="flex items-center gap-1">
                      👀 조회 {notice.views}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 pt-4 border-t flex justify-center">
              <button
                onClick={() => setIsNoticeListOpen(false)}
                className="text-gray-500 hover:text-gray-800 font-medium"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}