import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
// scheduleApi에서 함수와 타입을 가져옵니다.
import {
  getSchedules,
  createSchedule,
  updateSchedule,
  deleteSchedule,
  type ClassSchedule,
  type ScheduleCategory,
} from '@/api/scheduleApi';

import {
  getUnwrittenDiaryStudents,
  type UnwrittenStudent,
} from '@/api/diaryApi';
import { getTeacherDashboard } from '@/api/dashboardApi';

import {
  X,
  Calendar as CalendarIcon,
  Clock,
  Plus,
  PenLine,
  List,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Brain,
  FileText,
} from 'lucide-react';

// --- 타입 정의 (API 파일에 정의된 것을 사용하므로 중복 제거 가능하지만, UI용 매핑은 유지) ---
interface Student {
  studentId: number;
  name: string;
  imgUrl?: string;
}

interface TeacherHomeData {
  classTemperature: number;
  students: Student[];
}

// 카테고리 매핑 (UI <-> API)
const CATEGORY_MAP: Record<string, ScheduleCategory> = {
  업무: 'WORK',
  수업: 'CLASS',
  행사: 'EVENT',
  상담: 'COUNSELING',
};

const CATEGORY_REVERSE_MAP: Record<ScheduleCategory, string> = {
  WORK: '업무',
  CLASS: '수업',
  EVENT: '행사',
  COUNSELING: '상담',
};

// --- 더미 데이터 (AI 분석 및 기타) ---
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

// --- 날짜 헬퍼 함수 ---
const getFormattedDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getWeekDates = (baseDate: Date) => {
  const currentDay = baseDate.getDay(); // 0: 일요일, 1: 월요일...
  const startOfWeek = new Date(baseDate);
  startOfWeek.setDate(baseDate.getDate() - currentDay); // 이번 주 일요일로 이동

  const week = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(startOfWeek);
    d.setDate(startOfWeek.getDate() + i);
    week.push({
      day: ['일', '월', '화', '수', '목', '금', '토'][i],
      dateNum: String(d.getDate()),
      fullDate: getFormattedDate(d),
    });
  }
  return week;
};

export default function TeacherDashboard() {
  const navigate = useNavigate();
  const { user, currentClassId, setCurrentClassId } = useAuthStore();

  // --- 상태 관리 ---
  const [isLoading, setIsLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<TeacherHomeData | null>(
    null,
  );
  const [unwrittenStudents, setUnwrittenStudents] = useState<
    UnwrittenStudent[]
  >([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  // 일기 미작성 학생 조회
  useEffect(() => {
    if (currentClassId) {
      getUnwrittenDiaryStudents(currentClassId)
        .then((data) => {
          setUnwrittenStudents(data);
        })
        .catch((error) => {
          console.error('일기 미작성 학생 조회 실패:', error);
        });
    }
  }, [currentClassId]);

  // 일정 관련 상태
  const [schedules, setSchedules] = useState<ClassSchedule[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(
    getFormattedDate(new Date()),
  );
  const [weekDates, setWeekDates] = useState(getWeekDates(new Date()));

  const [isAddScheduleOpen, setIsAddScheduleOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // 입력 폼 상태
  const [newSchedule, setNewSchedule] = useState({
    title: '',
    startTime: '',
    endTime: '',
    type: '업무',
    desc: '',
  });

  const [flippedCardIds, setFlippedCardIds] = useState<Set<number>>(new Set());
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [isWriteNoticeOpen, setIsWriteNoticeOpen] = useState(false);
  const [isNoticeListOpen, setIsNoticeListOpen] = useState(false);

  // --- 시계 ---
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // --- 데이터 패칭 (초기 로드 및 일정 조회) ---
  useEffect(() => {
    // 1. 대시보드 기본 데이터 로드
    const fetchDashboard = async () => {
      try {
        const data = await getTeacherDashboard();
        if (data.classroomId) {
          setCurrentClassId(data.classroomId);
        }
        // 임시 데이터 설정 (학생 명단 등은 별도 API 필요할 수 있음)
        setDashboardData({ students: [], classTemperature: 36.5 });
      } catch (error) {
        console.error('대시보드 정보 조회 실패:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchDashboard();

    // 2. 일정 데이터 로드 (이번 주 전체)
    fetchScheduleList();
  }, [setCurrentClassId]);

  // API 호출 함수
  const fetchScheduleList = async () => {
    try {
      const from = weekDates[0].fullDate;
      const to = weekDates[6].fullDate;

      // scheduleApi 사용
      const data = await getSchedules({ from, to });
      setSchedules(data);
    } catch (error) {
      console.error('일정 불러오기 실패:', error);
    }
  };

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

  const handleDateClick = (dateStr: string) => setSelectedDate(dateStr);

  const openAddModal = () => {
    setIsEditMode(false);
    setNewSchedule({
      title: '',
      startTime: '09:00',
      endTime: '10:00',
      type: '업무',
      desc: '',
    });
    setIsAddScheduleOpen(true);
  };

  const openEditModal = (schedule: ClassSchedule) => {
    setIsEditMode(true);
    setEditingId(schedule.id);
    setNewSchedule({
      title: schedule.title,
      startTime: schedule.startTime,
      endTime: schedule.endTime,
      type: CATEGORY_REVERSE_MAP[schedule.category] || '업무',
      desc: schedule.content || '',
    });
    setIsAddScheduleOpen(true);
  };

  const handleSaveSchedule = async () => {
    const payload = {
      category: CATEGORY_MAP[newSchedule.type],
      date: selectedDate,
      startTime: newSchedule.startTime,
      endTime: newSchedule.endTime,
      title: newSchedule.title,
      content: newSchedule.desc,
    };

    try {
      if (isEditMode && editingId) {
        // 수정 (PUT) - scheduleApi 사용
        await updateSchedule(editingId, payload);
      } else {
        // 추가 (POST) - scheduleApi 사용
        await createSchedule(payload);
      }

      // 저장 후 목록 갱신 및 모달 닫기
      await fetchScheduleList();
      setIsAddScheduleOpen(false);
    } catch (error) {
      console.error('일정 저장 실패:', error);
      alert('일정 저장 중 오류가 발생했습니다.');
    }
  };

  const handleDeleteSchedule = async (id: number) => {
    if (confirm('이 일정을 삭제하시겠습니까?')) {
      try {
        // 삭제 (DELETE) - scheduleApi 사용
        await deleteSchedule(id);
        await fetchScheduleList();
      } catch (error) {
        console.error('일정 삭제 실패:', error);
        alert('일정 삭제 중 오류가 발생했습니다.');
      }
    }
  };

  const toggleFlip = (id: number) => {
    setFlippedCardIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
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

  // 선택된 날짜에 해당하는 일정 필터링 및 시간순 정렬
  const currentScheduleList = schedules
    .filter((s) => s.date === selectedDate)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  return (
    <div className="p-6 max-w-[1600px] mx-auto space-y-6 font-sans">
      {/* 상단 헤더 */}
      <div className="flex justify-between items-start px-2">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            안녕하세요, {user?.name || '선생님'} 선생님!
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
                <h3 className="text-lg font-bold text-gray-800">
                  이번 주 일정
                </h3>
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
                const isActive = selectedDate === item.fullDate;
                // 해당 날짜에 일정이 있는지 확인
                const hasEvent = schedules.some(
                  (s) => s.date === item.fullDate,
                );

                return (
                  <div
                    key={item.fullDate}
                    onClick={() => handleDateClick(item.fullDate)}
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
                      {item.dateNum}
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
                currentScheduleList.map((schedule) => {
                  const displayType = CATEGORY_REVERSE_MAP[schedule.category];
                  return (
                    <div
                      key={schedule.id}
                      className="flex items-center gap-3 p-3 rounded-2xl bg-gray-50 border border-gray-100 hover:border-blue-200 transition-colors group relative"
                    >
                      <div className="flex-shrink-0 text-center w-20 border-r border-gray-200 pr-4">
                        <span className="block text-[10px] text-gray-500 font-medium">
                          {parseInt(schedule.startTime.split(':')[0]) < 12
                            ? 'AM'
                            : 'PM'}
                        </span>
                        <span className="block text-sm font-bold text-gray-800">
                          {schedule.startTime}
                        </span>
                        <span className="block text-[10px] text-gray-400">
                          ~ {schedule.endTime}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0 pl-2">
                        <div className="flex items-center gap-2 mb-0.5">
                          <span
                            className={`flex-shrink-0 px-1.5 py-0.5 rounded text-[9px] font-bold ${
                              schedule.category === 'EVENT'
                                ? 'bg-blue-100 text-blue-600'
                                : schedule.category === 'CLASS'
                                  ? 'bg-green-100 text-green-600'
                                  : schedule.category === 'COUNSELING'
                                    ? 'bg-purple-100 text-purple-600'
                                    : 'bg-gray-200 text-gray-600'
                            }`}
                          >
                            {displayType}
                          </span>
                          <h4 className="font-bold text-gray-800 text-sm truncate group-hover:text-blue-600 transition-colors">
                            {schedule.title}
                          </h4>
                        </div>
                        <p className="text-[11px] text-gray-500 truncate">
                          {schedule.content}
                        </p>
                      </div>

                      {/* 액션 버튼들 */}
                      <div className="flex items-center gap-2 flex-shrink-0">
                        {schedule.category === 'COUNSELING' && (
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
                  );
                })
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
                온도는 학생들의 일기 내용을 바탕으로 AI가 분석한 감정
                온도입니다.
              </p>
            </div>

            <div className="relative group">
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
                      특이 사항이 발견된
                      <br />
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
                          {/* 앞면 */}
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

              <button
                onClick={scrollRight}
                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-8 h-8 bg-white/80 backdrop-blur-sm rounded-full shadow-md flex items-center justify-center text-gray-600 hover:bg-white hover:text-gray-900 transition-all opacity-0 group-hover:opacity-100 disabled:opacity-0"
                style={{ marginRight: '-10px' }}
              >
                <ChevronRight size={18} />
              </button>
            </div>
          </div>

          {/* 하루 일지 미작성 명단 */}
          <div className="bg-white rounded-[24px] p-5 shadow-sm border border-gray-100 flex flex-col -mt-2">
            {/* 헤더 영역 */}
            <div className="flex justify-between items-center mb-3">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-gray-800">
                  하루 일지 미작성 명단
                </h3>
                <span className="bg-gray-100 text-gray-600 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {unwrittenStudents.length}
                </span>
              </div>
            </div>

            {/* 리스트 영역: 2열 그리드 적용, 고정 높이 대신 최대 높이 설정 */}
            <div className="grid grid-cols-2 gap-2 overflow-y-auto custom-scrollbar pr-1 max-h-[200px]">
              {unwrittenStudents.length > 0 ? (
                unwrittenStudents.map((student) => (
                  <div
                    key={student.id}
                    className="flex items-center gap-2.5 p-2 bg-gray-50/50 rounded-xl border border-transparent hover:border-blue-100 hover:bg-white transition-all"
                  >
                    {/* 프로필 아이콘 */}
                    <div className="w-7 h-7 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 text-[10px] font-bold flex-shrink-0">
                      {student.name[0]}
                    </div>
                    {/* 이름 (알림 버튼 제거됨) */}
                    <span className="font-bold text-gray-700 text-xs truncate">
                      {student.name}
                    </span>
                  </div>
                ))
              ) : (
                /* 데이터가 없을 때 메시지는 2칸을 모두 차지하도록 col-span-2 설정 */
                <div className="col-span-2 text-center text-gray-400 py-6 text-xs">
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
                {isEditMode ? '일정 수정' : '새 일정 추가'}
                <span className="text-sm font-normal text-gray-500 ml-2">
                  ({selectedDate})
                </span>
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
                    시작 시간
                  </label>
                  <input
                    type="time"
                    className="w-full p-3 bg-gray-50 rounded-xl border focus:border-orange-400 outline-none"
                    value={newSchedule.startTime}
                    onChange={(e) =>
                      setNewSchedule({
                        ...newSchedule,
                        startTime: e.target.value,
                      })
                    }
                  />
                </div>
                <div className="flex-1">
                  <label className="block text-sm font-bold text-gray-700 mb-1">
                    종료 시간
                  </label>
                  <input
                    type="time"
                    className="w-full p-3 bg-gray-50 rounded-xl border focus:border-orange-400 outline-none"
                    value={newSchedule.endTime}
                    onChange={(e) =>
                      setNewSchedule({
                        ...newSchedule,
                        endTime: e.target.value,
                      })
                    }
                  />
                </div>
              </div>
              <div>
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
