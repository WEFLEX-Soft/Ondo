import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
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
  getStudentDiaries,
  type UnwrittenStudent,
} from '@/api/diaryApi';
import { getTeacherDashboard } from '@/api/dashboardApi';
import { getStudentOndo, type StudentOndo } from '@/api/teacherApi';
import { noticeApi, type NoticeResponse } from '@/api/noticeApi';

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
  FileText,
  User,
  ChevronDown,
  ChevronUp,
  Save,
  Smile,
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';

// 타입 정의
interface Student {
  studentId: number;
  name: string;
  imgUrl?: string;
}

interface TeacherHomeData {
  classTemperature: number;
  students: Student[];
}

const HOURS = Array.from({ length: 18 }, (_, i) =>
  (i + 6).toString().padStart(2, '0'),
);

const MINUTES = ['00', '10', '20', '30', '40', '50'];

const getOndoColor = (temp: number) => {
  if (temp <= 20)
    return 'bg-gradient-to-br from-blue-600 via-blue-400 to-cyan-200 shadow-blue-200/50';

  if (temp <= 40)
    return 'bg-gradient-to-br from-teal-600 via-teal-400 to-emerald-200 shadow-teal-200/50';

  if (temp <= 60)
    return 'bg-gradient-to-br from-yellow-500 via-amber-400 to-yellow-100 shadow-yellow-200/50';

  if (temp <= 80)
    return 'bg-gradient-to-br from-orange-600 via-orange-500 to-pink-300 shadow-orange-200/50';

  return 'bg-gradient-to-br from-red-600 via-rose-500 to-pink-200 shadow-red-200/50';
};

const getOndoBadgeColor = (temp: number) => {
  if (temp <= 20) return 'bg-blue-500';
  if (temp <= 40) return 'bg-green-500';
  if (temp <= 60) return 'bg-yellow-500';
  if (temp <= 80) return 'bg-orange-500';
  return 'bg-red-500';
};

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

// 날짜 헬퍼 함수
const getFormattedDate = (date: Date): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getWeekDates = (baseDate: Date) => {
  const currentDay = baseDate.getDay();
  const startOfWeek = new Date(baseDate);
  startOfWeek.setDate(baseDate.getDate() - currentDay);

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

// 시간 문자열("HH:mm")을 분 단위 정수로 변환하는 헬퍼 함수
const timeToMinutes = (timeStr: string) => {
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
};

export default function TeacherDashboard() {
  const navigate = useNavigate();
  const { user, currentClassId, setCurrentClassId } = useAuthStore();

  // 상태 관리
  const [isLoading, setIsLoading] = useState(true);
  const [dashboardData, setDashboardData] = useState<TeacherHomeData | null>(
    null,
  );
  const [unwrittenStudents, setUnwrittenStudents] = useState<
    UnwrittenStudent[]
  >([]);
  // 전체 학생 목록 (상담 일정 추가용, 정렬됨)
  const [allStudents, setAllStudents] = useState<StudentOndo[]>([]);
  // 온도 카드용 학생 목록 (필터링됨)
  const [ondoStudents, setOndoStudents] = useState<
    (StudentOndo & {
      recentDiaryContent?: string;
      recentAiAnalysis?: string;
    })[]
  >([]);
  const [currentTime, setCurrentTime] = useState(new Date());

  // 데이터 로딩 (학생, 일기, 온도)
  useEffect(() => {
    if (currentClassId) {
      getUnwrittenDiaryStudents(currentClassId)
        .then((data) => {
          const sorted = data.sort((a, b) => a.studentNumber - b.studentNumber);
          setUnwrittenStudents(sorted);
        })
        .catch((error) => console.error('일기 미작성 학생 조회 실패:', error));

      getStudentOndo(currentClassId)
        .then(async (data: StudentOndo[]) => {
          const sortedData = [...data].sort(
            (a, b) => a.studentNumber - b.studentNumber,
          );
          setAllStudents(sortedData);

          const validStudents = data.filter((s) => s.recentOndo !== null);

          const studentsWithDiary = await Promise.all(
            validStudents.map(async (student) => {
              try {
                const diaries = await getStudentDiaries(student.studentId);
                const sortedDiaries = diaries.sort(
                  (a, b) =>
                    new Date(b.writtenDate).getTime() -
                    new Date(a.writtenDate).getTime(),
                );
                const recentContent =
                  sortedDiaries.length > 0
                    ? sortedDiaries[0].content
                    : undefined;
                const recentAiAnalysis =
                  sortedDiaries.length > 0 && sortedDiaries[0].aiAnalysis
                    ? sortedDiaries[0].aiAnalysis
                    : undefined;

                return {
                  ...student,
                  ondo: student.recentOndo,
                  recentDiaryContent: recentContent,
                  recentAiAnalysis: recentAiAnalysis,
                };
              } catch (e) {
                return {
                  ...student,
                  ondo: student.recentOndo,
                };
              }
            }),
          );
          setOndoStudents(studentsWithDiary);
        })
        .catch((error) => console.error('학생 온도 조회 실패:', error));
    }
  }, [currentClassId]);

  // 일정 관련 상태
  // 주간 이동을 위한 기준 날짜 (기본값: 오늘)
  const [currentWeekBaseDate, setCurrentWeekBaseDate] = useState(new Date());
  const [schedules, setSchedules] = useState<ClassSchedule[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>(
    getFormattedDate(new Date()),
  );
  // 주간 날짜들을 State로 관리
  const [weekDates, setWeekDates] = useState(getWeekDates(new Date()));

  const [isAddScheduleOpen, setIsAddScheduleOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // newSchedule 상태
  const [newSchedule, setNewSchedule] = useState({
    date: '',
    title: '',
    startTime: '09:00',
    endTime: '10:00',
    type: '업무',
    desc: '',
    studentId: 0,
  });

  const [flippedCardIds, setFlippedCardIds] = useState<Set<number>>(new Set());
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // 알림장 관련 상태
  const [isWriteNoticeOpen, setIsWriteNoticeOpen] = useState(false);
  const [isNoticeListOpen, setIsNoticeListOpen] = useState(false);
  const [notices, setNotices] = useState<NoticeResponse[]>([]);
  const [noticeText, setNoticeText] = useState('');

  // 알림장 모달 내부 상태 (주간 조회, 접기/펼치기, 수정)
  const [noticePageDate, setNoticePageDate] = useState(new Date());
  const [expandedNoticeIds, setExpandedNoticeIds] = useState<Set<number>>(
    new Set(),
  );
  const [editingNoticeId, setEditingNoticeId] = useState<number | null>(null);
  const [editNoticeContent, setEditNoticeContent] = useState('');

  // 시계
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // currentWeekBaseDate가 변경되면 weekDates를 갱신
  useEffect(() => {
    const newWeekDates = getWeekDates(currentWeekBaseDate);
    setWeekDates(newWeekDates);
  }, [currentWeekBaseDate]);

  // weekDates나 currentClassId가 변경되면 일정을 다시 불러옴
  useEffect(() => {
    if (currentClassId && weekDates.length > 0) {
      fetchScheduleList();
    }
  }, [weekDates, currentClassId]);

  const fetchNoticeList = async () => {
    if (!currentClassId) return;
    try {
      const response = await noticeApi.getNotices(currentClassId);
      setNotices(response.data);
    } catch (error) {
      console.error('알림장 목록 조회 실패:', error);
    }
  };

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const data = await getTeacherDashboard();
        if (data.classroomId) setCurrentClassId(data.classroomId);
        setDashboardData({ students: [], classTemperature: 36.5 });
      } catch (error) {
        console.error('대시보드 정보 조회 실패:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboard();
  }, [setCurrentClassId]);

  useEffect(() => {
    if (currentClassId) fetchNoticeList();
  }, [currentClassId]);

  useEffect(() => {
    if (!isNoticeListOpen) {
      setNoticePageDate(new Date());
      setExpandedNoticeIds(new Set());
      setEditingNoticeId(null);
      setEditNoticeContent('');
    }
  }, [isNoticeListOpen]);

  const fetchScheduleList = async () => {
    try {
      const from = weekDates[0].fullDate;
      const to = weekDates[6].fullDate;
      const data = await getSchedules({ from, to });
      setSchedules(data);
    } catch (error) {
      console.error('일정 불러오기 실패:', error);
    }
  };

  // 주간 이동 핸들러
  const handlePrevWeek = () => {
    const newDate = new Date(currentWeekBaseDate);
    newDate.setDate(newDate.getDate() - 7);
    setCurrentWeekBaseDate(newDate);
  };

  const handleNextWeek = () => {
    const newDate = new Date(currentWeekBaseDate);
    newDate.setDate(newDate.getDate() + 7);
    setCurrentWeekBaseDate(newDate);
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
      date: selectedDate,
      title: '',
      startTime: '09:00',
      endTime: '10:00',
      type: '업무',
      desc: '',
      studentId: 0,
    });
    setIsAddScheduleOpen(true);
  };

  const openEditModal = (schedule: ClassSchedule) => {
    setIsEditMode(true);
    setEditingId(schedule.id);

    let targetStudentId = 0;
    if (schedule.category === 'COUNSELING' && (schedule as any).studentName) {
      const foundStudent = allStudents.find(
        (s) => s.studentName === (schedule as any).studentName,
      );
      if (foundStudent) targetStudentId = foundStudent.studentId;
    }

    setNewSchedule({
      date: schedule.date,
      title: schedule.title,
      startTime: schedule.startTime.substring(0, 5),
      endTime: schedule.endTime.substring(0, 5),
      type: CATEGORY_REVERSE_MAP[schedule.category] || '업무',
      desc: schedule.content || '',
      studentId: targetStudentId,
    });
    setIsAddScheduleOpen(true);
  };

  const handleStudentSelect = (studentId: number) => {
    const student = allStudents.find((s) => s.studentId === studentId);
    if (student) {
      setNewSchedule((prev) => ({
        ...prev,
        studentId: studentId,
        title: `${student.studentName} 학부모 상담`,
      }));
    } else {
      setNewSchedule((prev) => ({
        ...prev,
        studentId: 0,
      }));
    }
  };

  const handleTimeChange = (
    type: 'start' | 'end',
    part: 'hour' | 'minute',
    value: string,
  ) => {
    const current =
      type === 'start' ? newSchedule.startTime : newSchedule.endTime;
    const [h, m] = current.split(':');
    const newTime = part === 'hour' ? `${value}:${m}` : `${h}:${value}`;

    setNewSchedule((prev) => ({
      ...prev,
      [type === 'start' ? 'startTime' : 'endTime']: newTime,
    }));
  };

  const handleSaveSchedule = async () => {
    const newStart = timeToMinutes(newSchedule.startTime);
    const newEnd = timeToMinutes(newSchedule.endTime);

    const isOverlapping = schedules.some((s) => {
      if (s.date !== newSchedule.date) return false;
      if (isEditMode && s.id === editingId) return false;

      const sStart = timeToMinutes(s.startTime);
      const sEnd = timeToMinutes(s.endTime);

      return newStart < sEnd && newEnd > sStart;
    });

    if (isOverlapping) {
      alert('다른 일정과 시간이 겹쳐서 추가할 수 없습니다.');
      return;
    }

    const payload = {
      category: CATEGORY_MAP[newSchedule.type],
      date: newSchedule.date,
      startTime: newSchedule.startTime,
      endTime: newSchedule.endTime,
      title: newSchedule.title,
      content: newSchedule.desc,
      studentId: newSchedule.type === '상담' ? newSchedule.studentId : 0,
    };

    try {
      if (isEditMode && editingId) {
        await updateSchedule(editingId, payload);
      } else {
        await createSchedule(payload);
      }
      await fetchScheduleList();
      setIsAddScheduleOpen(false);
    } catch (error: any) {
      console.error('일정 저장 실패:', error);
      if (
        error.response?.status === 409 ||
        error.response?.data?.message?.includes('overlap')
      ) {
        alert('다른 일정과 시간이 겹쳐서 추가할 수 없습니다.');
      } else {
        alert('일정 저장 중 오류가 발생했습니다.');
      }
    }
  };

  const handleDeleteSchedule = async (id: number) => {
    if (confirm('이 일정을 삭제하시겠습니까?')) {
      try {
        await deleteSchedule(id);
        await fetchScheduleList();
      } catch (error) {
        console.error('일정 삭제 실패:', error);
        alert('일정 삭제 중 오류가 발생했습니다.');
      }
    }
  };

  const handleWriteNoticeClick = () => {
    const today = getFormattedDate(new Date());
    const hasTodayNotice = notices.some((n) => n.noticeDate === today);
    if (hasTodayNotice) {
      alert(
        '오늘의 알림장은 이미 작성되었습니다.\n[이번 주 알림장] 메뉴에서 내용을 수정해주세요.',
      );
      return;
    }
    setIsWriteNoticeOpen(true);
  };

  const handleCreateNotice = async () => {
    if (!currentClassId) return;
    if (!noticeText.trim()) {
      alert('공지 내용을 입력해주세요.');
      return;
    }

    const today = getFormattedDate(new Date());
    const hasTodayNotice = notices.some((n) => n.noticeDate === today);
    if (hasTodayNotice) {
      alert('오늘의 알림장은 이미 작성되었습니다.');
      setIsWriteNoticeOpen(false);
      return;
    }

    try {
      await noticeApi.createNotice({
        classroomId: currentClassId,
        text: noticeText,
        noticeDate: today,
      });
      setNoticeText('');
      setIsWriteNoticeOpen(false);
      fetchNoticeList();
      alert('공지사항이 등록되었습니다.');
    } catch (error) {
      console.error('공지사항 등록 실패:', error);
      alert('공지사항 등록 중 오류가 발생했습니다.');
    }
  };

  const handleUpdateNotice = async (notice: NoticeResponse) => {
    if (!currentClassId) return;
    if (!editNoticeContent.trim()) {
      alert('공지 내용을 입력해주세요.');
      return;
    }
    try {
      await noticeApi.updateNotice(notice.noticeId, {
        classroomId: currentClassId,
        text: editNoticeContent,
        noticeDate: notice.noticeDate,
      });
      setEditingNoticeId(null);
      setEditNoticeContent('');
      fetchNoticeList();
      alert('공지사항이 수정되었습니다.');
    } catch (error) {
      console.error('공지사항 수정 실패:', error);
      alert('공지사항 수정 중 오류가 발생했습니다.');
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

  const handlePrevNoticeWeek = () => {
    const newDate = new Date(noticePageDate);
    newDate.setDate(noticePageDate.getDate() - 7);
    setNoticePageDate(newDate);
  };

  const handleNextNoticeWeek = () => {
    const newDate = new Date(noticePageDate);
    newDate.setDate(noticePageDate.getDate() + 7);
    setNoticePageDate(newDate);
  };

  const toggleNoticeExpand = (id: number) => {
    setExpandedNoticeIds((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return newSet;
    });
  };

  const startEditNotice = (notice: NoticeResponse) => {
    setEditingNoticeId(notice.noticeId);
    setEditNoticeContent(notice.text);
    setExpandedNoticeIds((prev) => new Set(prev).add(notice.noticeId));
  };

  if (isLoading)
    return (
      <div className="flex h-screen items-center justify-center">
        로딩 중...
      </div>
    );
  if (!dashboardData) return null;

  const currentScheduleList = schedules
    .filter((s) => s.date === selectedDate)
    .sort((a, b) => a.startTime.localeCompare(b.startTime));

  const parseTime = (timeStr: string) => {
    const [h, m] = timeStr.split(':');
    return { h, m };
  };

  const start = parseTime(newSchedule.startTime);
  const end = parseTime(newSchedule.endTime);

  const noticeWeek = getWeekDates(noticePageDate);
  const noticeWeekDates = noticeWeek.map((d) => d.fullDate);
  const filteredNotices = notices
    .filter((n) => noticeWeekDates.includes(n.noticeDate))
    .sort(
      (a, b) =>
        new Date(b.noticeDate).getTime() - new Date(a.noticeDate).getTime(),
    );

  const isToday = (dateStr: string) => dateStr === getFormattedDate(new Date());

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
          {/* 초 단위 제거 (second 옵션 없음) */}
          <span className="flex items-center gap-1.5 text-gray-800 font-bold tabular-nums">
            <Clock size={16} />
            {currentTime.toLocaleTimeString('ko-KR', {
              hour12: true,
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 좌측 컬럼 */}
        <div className="lg:col-span-8 space-y-6">
          <div className="flex gap-4">
            <button
              onClick={handleWriteNoticeClick}
              className="flex-1 bg-white hover:bg-blue-50/50 rounded-[28px] p-5 shadow-sm border border-gray-100 flex items-center justify-between transition-all group"
            >
              <div className="text-left">
                <h3 className="text-lg font-bold text-gray-800 group-hover:text-blue-600">
                  알림장 작성
                </h3>
                <p className="text-xs text-gray-400 mt-1">
                  오늘의 알림장 작성하기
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
                  이번 주 알림장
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

          {/* 이번 주 일정 */}
          <div className="bg-white rounded-[32px] p-6 shadow-sm border border-gray-100 flex flex-col min-h-[400px]">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="bg-orange-100 p-2 rounded-lg text-orange-600">
                  <CalendarIcon size={20} />
                </div>
                {/* 주간 이동 버튼 */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrevWeek}
                    className="p-1 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <ChevronLeft size={20} />
                  </button>
                  <h3 className="text-lg font-bold text-gray-800">주간 일정</h3>
                  <button
                    onClick={handleNextWeek}
                    className="p-1 hover:bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors"
                  >
                    <ChevronRight size={20} />
                  </button>
                </div>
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

            <div className="space-y-2 px-4 pr-2">
              {currentScheduleList.length === 0 ? (
                <div className="h-40 flex flex-col items-center justify-center text-gray-400 py-8">
                  <CalendarIcon size={32} className="mb-2 opacity-20" />
                  <p className="text-sm">등록된 일정이 없습니다.</p>
                </div>
              ) : (
                currentScheduleList.map((schedule) => {
                  const displayType = CATEGORY_REVERSE_MAP[schedule.category];

                  // [시간 파싱 로직]
                  const now = new Date();
                  const cleanEndTime =
                    schedule.endTime.length > 5
                      ? schedule.endTime.substring(0, 5)
                      : schedule.endTime;
                  const scheduleEnd = new Date(
                    `${schedule.date}T${cleanEndTime}:00`,
                  );
                  const isPassed = now > scheduleEnd;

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
                        {/* 화면 표시용 시간 자르기 (초 제거) */}
                        <span className="block text-sm font-bold text-gray-800">
                          {schedule.startTime.substring(0, 5)}
                        </span>
                        <span className="block text-[10px] text-gray-400">
                          ~ {schedule.endTime.substring(0, 5)}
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
                          {schedule.category === 'COUNSELING' &&
                            (schedule as any).studentName && (
                              <span className="text-[10px] text-purple-500 bg-purple-50 px-1.5 py-0.5 rounded-full font-bold">
                                {(schedule as any).studentName} 학생
                              </span>
                            )}
                        </div>
                        <p className="text-[11px] text-gray-500 truncate">
                          {schedule.content}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        {schedule.category === 'COUNSELING' && (
                          <button
                            onClick={(e) => {
                              // 지난 일정이면 클릭 차단
                              if (isPassed) return;
                              e.stopPropagation();
                              let targetStudentId = 0;
                              if ((schedule as any).studentName) {
                                const found = allStudents.find(
                                  (s) =>
                                    s.studentName ===
                                    (schedule as any).studentName,
                                );
                                if (found) targetStudentId = found.studentId;
                              }
                              navigate(
                                `/teacher/meeting?classroomId=${currentClassId}&studentId=${targetStudentId}`,
                              );
                            }}
                            // 버튼 비활성화
                            disabled={isPassed}
                            className={`px-2 py-1 border rounded-lg text-[10px] font-bold transition-colors shadow-sm ${
                              isPassed
                                ? 'bg-gray-100 border-gray-200 text-gray-400 cursor-not-allowed'
                                : 'bg-white border-purple-200 text-purple-600 hover:bg-purple-50'
                            }`}
                          >
                            {isPassed ? '상담 종료' : '상담 입장'}
                          </button>
                        )}
                        {/* 시간이 지난 일정은 수정/삭제 아이콘 숨김 */}
                        {!isPassed && (
                          <div className="flex items-center gap-1 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openEditModal(schedule);
                              }}
                              className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600"
                            >
                              <PenLine size={14} />
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteSchedule(schedule.id);
                              }}
                              className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-500"
                            >
                              <X size={14} />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* 우측 컬럼: 집중 케어 등 */}
        <div className="lg:col-span-4 space-y-1">
          {/* 오늘의 집중 케어 */}
          <div className="relative">
            <div className="px-1 mb-2">
              <div className="flex items-center gap-2">
                <div className="relative group">
                  <AlertCircle
                    className="text-red-500 cursor-pointer"
                    size={24}
                  />
                  <div className="absolute left-0 top-full mt-2 w-64 p-3 bg-gray-900/95 text-white text-xs rounded-xl shadow-xl z-50 hidden group-hover:block backdrop-blur-sm border border-white/10 whitespace-pre-line leading-relaxed">
                    AI 감정 분석 결과를 바탕으로, 오늘의 하루일지 온도가 낮은
                    학생부터 확인할 수 있습니다. 온도가 낮으면 파란계열, 높으면
                    빨간계열로 나타납니다.
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-800">
                  오늘의 집중 케어
                </h3>
              </div>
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
                {ondoStudents.length > 0 ? (
                  ondoStudents.map((student) => {
                    const isFlipped = flippedCardIds.has(student.studentId);
                    const borderClass = getOndoColor(student.ondo);
                    const badgeClass = getOndoBadgeColor(student.ondo);

                    return (
                      <div
                        key={student.studentId}
                        onClick={() => toggleFlip(student.studentId)}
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
                            className={`absolute inset-0 w-full h-full backface-hidden rounded-[24px] shadow-xl flex flex-col transition-all duration-300 p-[5px] ${borderClass}`}
                            style={{
                              backfaceVisibility: 'hidden',
                              zIndex: isFlipped ? 0 : 1,
                            }}
                          >
                            <div className="relative w-full h-full bg-white rounded-[19px] overflow-hidden">
                              {student.profileImageUrl ? (
                                <img
                                  src={student.profileImageUrl}
                                  alt={student.studentName}
                                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover/card:scale-110"
                                />
                              ) : (
                                <div className="absolute inset-0 flex items-center justify-center bg-gray-100">
                                  <User size={80} className="text-gray-300" />
                                </div>
                              )}

                              <div className="absolute bottom-0 left-0 w-full p-4 z-10 bg-gradient-to-t from-black/80 via-black/40 to-transparent pt-12">
                                <div className="flex items-end justify-between">
                                  <div className="text-left">
                                    <h4 className="text-white text-xl font-bold tracking-tight drop-shadow-lg">
                                      {student.studentName}
                                    </h4>
                                  </div>
                                  <div
                                    className={`px-2.5 py-1 rounded-xl shadow-lg flex items-center gap-1 border border-white/30 backdrop-blur-md ${badgeClass}`}
                                  >
                                    <span className="text-white font-black text-sm">
                                      {student.ondo.toFixed(1)}
                                    </span>
                                    <span className="text-white text-[10px] font-bold">
                                      °C
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>{' '}
                          </div>
                          {/* 뒷면 */}
                          <div
                            className="absolute inset-0 w-full h-full backface-hidden rounded-[24px] bg-white p-5 shadow-xl border-2 border-gray-100 flex flex-col justify-between"
                            style={{
                              backfaceVisibility: 'hidden',
                              transform: 'rotateY(180deg)',
                              zIndex: isFlipped ? 1 : 0,
                            }}
                          >
                            <div className="flex-1 overflow-hidden flex flex-col min-h-0">
                              <div className="flex items-center justify-between mb-3 shrink-0">
                                <h4 className="text-base font-bold text-gray-800 truncate">
                                  {student.studentName}
                                </h4>
                                <span
                                  className={`text-xs font-bold text-white px-2.5 py-1 rounded-full shadow-sm ${badgeClass}`}
                                >
                                  {student.ondo.toFixed(1)}°C
                                </span>
                              </div>
                              <div className="flex-1 bg-gray-50 p-3 rounded-xl border border-gray-100 overflow-y-auto custom-scrollbar relative">
                                {student.recentAiAnalysis ? (
                                  <p className="text-xs text-gray-600 leading-relaxed whitespace-pre-wrap font-medium">
                                    <span className="block mb-1 text-orange-500 font-bold">
                                      ✨ AI 마음 분석
                                    </span>
                                    {student.recentAiAnalysis}
                                  </p>
                                ) : (
                                  <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 gap-2">
                                    <FileText size={24} className="opacity-20" />
                                    <span className="text-[10px]">
                                      {student.recentDiaryContent
                                        ? 'AI 분석 대기 중입니다'
                                        : '작성된 일기가 없습니다'}
                                    </span>
                                  </div>
                                )}
                              </div>
                            </div>
                            <div className="mt-3 shrink-0">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  navigate('/teacher/students', {
                                    state: { studentId: student.studentId },
                                  });
                                }}
                                className="w-full py-2.5 bg-gray-900 text-white rounded-xl text-xs font-bold hover:bg-black active:scale-95 transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <span>학생 정보 상세</span>
                                <ChevronRight size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <div className="w-full flex items-center justify-center h-[240px]">
                    <div className="flex flex-col items-center gap-3 text-gray-400">
                      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center">
                        <Smile size={32} className="text-gray-400" />
                      </div>
                      <p className="font-bold text-gray-500">
                        집중 케어 대상 학생이 없습니다
                      </p>
                      <p className="text-xs">
                        우리 반 아이들의 마음 온도가 따뜻하네요! ☀️
                      </p>
                    </div>
                  </div>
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

          <div className="bg-white rounded-[24px] p-5 shadow-sm border border-gray-100 flex flex-col -mt-2">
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
            <div className="grid grid-cols-2 gap-2 overflow-y-auto custom-scrollbar pr-1 max-h-[200px]">
              {unwrittenStudents.length > 0 ? (
                unwrittenStudents.map((student) => (
                  <div
                    key={student.id}
                    className="flex items-center gap-2.5 p-2 bg-gray-50/50 rounded-xl border border-transparent hover:border-blue-100 hover:bg-white transition-all"
                  >
                    <div className="w-7 h-7 rounded-full bg-blue-50 flex items-center justify-center text-blue-500 text-[10px] font-bold flex-shrink-0">
                      {student.name[0]}
                    </div>
                    <span className="font-bold text-gray-700 text-xs truncate">
                      {student.studentNumber ? `${student.studentNumber}. ` : ''}
                      {student.name}
                    </span>
                  </div>
                ))
              ) : (
                <div className="col-span-2 text-center text-gray-400 py-6 text-xs">
                  모두 작성했습니다! 🎉
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 일정 추가 */}
      <Modal
        isOpen={isAddScheduleOpen}
        onClose={() => setIsAddScheduleOpen(false)}
        title={isEditMode ? `일정 수정` : `새 일정 추가`}
        size="md"
      >
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">
              분류
            </label>
            <select
              className="w-full p-3 bg-gray-50 rounded-xl border focus:border-orange-400 outline-none"
              value={newSchedule.type}
              onChange={(e) => {
                const newType = e.target.value;
                setNewSchedule({
                  ...newSchedule,
                  type: newType,
                  studentId: newType !== '상담' ? 0 : newSchedule.studentId,
                  title:
                    newType !== '상담' &&
                    newSchedule.title.includes('학부모 상담')
                      ? ''
                      : newSchedule.title,
                });
              }}
            >
              <option value="업무">업무</option>
              <option value="수업">수업</option>
              <option value="행사">행사</option>
              <option value="상담">상담</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-bold text-gray-700 mb-1">
              날짜
            </label>
            <input
              type="date"
              className="w-full p-3 bg-gray-50 rounded-xl border focus:border-orange-400 outline-none"
              value={newSchedule.date}
              onChange={(e) =>
                setNewSchedule({ ...newSchedule, date: e.target.value })
              }
            />
          </div>

          {newSchedule.type === '상담' && (
            <div>
              <label className="block text-sm font-bold text-gray-700 mb-1">
                상담 학생 선택
              </label>
              <select
                className="w-full p-3 bg-gray-50 rounded-xl border focus:border-orange-400 outline-none"
                value={newSchedule.studentId}
                onChange={(e) => handleStudentSelect(Number(e.target.value))}
              >
                <option value={0}>학생을 선택해주세요</option>
                {allStudents.map((student) => (
                  <option key={student.studentId} value={student.studentId}>
                    {student.studentName} ({student.studentNumber}번)
                  </option>
                ))}
              </select>
            </div>
          )}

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
              <div className="flex gap-2">
                <select
                  className="flex-1 p-3 bg-gray-50 rounded-xl border focus:border-orange-400 outline-none"
                  value={start.h}
                  onChange={(e) =>
                    handleTimeChange('start', 'hour', e.target.value)
                  }
                >
                  {HOURS.map((h) => (
                    <option key={`sh-${h}`} value={h}>
                      {h}시
                    </option>
                  ))}
                </select>
                <select
                  className="flex-1 p-3 bg-gray-50 rounded-xl border focus:border-orange-400 outline-none"
                  value={start.m}
                  onChange={(e) =>
                    handleTimeChange('start', 'minute', e.target.value)
                  }
                >
                  {MINUTES.map((m) => (
                    <option key={`sm-${m}`} value={m}>
                      {m}분
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex-1">
              <label className="block text-sm font-bold text-gray-700 mb-1">
                종료 시간
              </label>
              <div className="flex gap-2">
                <select
                  className="flex-1 p-3 bg-gray-50 rounded-xl border focus:border-orange-400 outline-none"
                  value={end.h}
                  onChange={(e) =>
                    handleTimeChange('end', 'hour', e.target.value)
                  }
                >
                  {HOURS.map((h) => (
                    <option key={`eh-${h}`} value={h}>
                      {h}시
                    </option>
                  ))}
                </select>
                <select
                  className="flex-1 p-3 bg-gray-50 rounded-xl border focus:border-orange-400 outline-none"
                  value={end.m}
                  onChange={(e) =>
                    handleTimeChange('end', 'minute', e.target.value)
                  }
                >
                  {MINUTES.map((m) => (
                    <option key={`em-${m}`} value={m}>
                      {m}분
                    </option>
                  ))}
                </select>
              </div>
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
      </Modal>

      {/* 공지사항 작성 */}
      <Modal
        isOpen={isWriteNoticeOpen}
        onClose={() => setIsWriteNoticeOpen(false)}
        title="알림장 작성"
        size="lg"
      >
        <div className="space-y-4">
          <textarea
            className="w-full h-48 bg-gray-50 rounded-xl p-4 resize-none focus:outline-none focus:ring-2 focus:ring-blue-200"
            placeholder="내용을 입력하세요..."
            value={noticeText}
            onChange={(e) => setNoticeText(e.target.value)}
          />
        </div>
        <div className="flex justify-end gap-3 mt-8">
          <button
            onClick={() => setIsWriteNoticeOpen(false)}
            className="px-6 py-3 rounded-xl bg-gray-100 font-medium hover:bg-gray-200"
          >
            취소
          </button>
          <button
            onClick={handleCreateNotice}
            className="px-6 py-3 rounded-xl bg-blue-500 text-white font-bold hover:bg-blue-600 shadow-lg shadow-blue-200"
          >
            작성 완료
          </button>
        </div>
      </Modal>

      {/* 이번주 알림장 모달 */}
      <Modal
        isOpen={isNoticeListOpen}
        onClose={() => setIsNoticeListOpen(false)}
        title="알림장 발송 내역"
        size="md"
      >
        <div className="mb-4 flex items-center justify-between bg-gray-50 p-2 rounded-xl">
          <button
            onClick={handlePrevNoticeWeek}
            className="p-1 hover:bg-gray-200 rounded-lg text-gray-500"
          >
            <ChevronLeft size={20} />
          </button>
          <span className="text-sm font-bold text-gray-700">
            {noticeWeekDates[0]} ~ {noticeWeekDates[6]}
          </span>
          <button
            onClick={handleNextNoticeWeek}
            className="p-1 hover:bg-gray-200 rounded-lg text-gray-500"
          >
            <ChevronRight size={20} />
          </button>
        </div>

        <div className="space-y-3 h-[420px] overflow-y-auto custom-scrollbar">
          {filteredNotices.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              해당 주간에 발송된 내역이 없습니다.
            </div>
          ) : (
            filteredNotices.map((notice) => {
              const isExpanded = expandedNoticeIds.has(notice.noticeId);
              const isEditing = editingNoticeId === notice.noticeId;
              const isNoticeToday = isToday(notice.noticeDate);

              return (
                <div
                  key={notice.noticeId}
                  className="rounded-2xl bg-white border border-gray-100 overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                >
                  <div
                    onClick={() => toggleNoticeExpand(notice.noticeId)}
                    className="p-4 flex items-center justify-between cursor-pointer hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <div className="bg-blue-100 p-2 rounded-lg text-blue-600">
                        <FileText size={16} />
                      </div>
                      <span className="font-bold text-gray-800 text-sm">
                        {notice.noticeDate}
                      </span>
                      {isNoticeToday && (
                        <span className="text-[10px] bg-red-100 text-red-500 px-1.5 py-0.5 rounded font-bold">
                          오늘
                        </span>
                      )}
                    </div>
                    <div className="text-gray-400">
                      {isExpanded ? (
                        <ChevronUp size={16} />
                      ) : (
                        <ChevronDown size={16} />
                      )}
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="px-4 pb-4 pt-0 border-t border-gray-50 bg-gray-50/30">
                      {isEditing ? (
                        <div className="mt-3 space-y-2">
                          <textarea
                            className="w-full h-32 p-3 rounded-xl border border-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-100 text-sm resize-none bg-white"
                            value={editNoticeContent}
                            onChange={(e) =>
                              setEditNoticeContent(e.target.value)
                            }
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              onClick={() => {
                                setEditingNoticeId(null);
                                setEditNoticeContent('');
                              }}
                              className="px-3 py-1.5 text-xs font-bold text-gray-500 hover:bg-gray-200 rounded-lg"
                            >
                              취소
                            </button>
                            <button
                              onClick={() => handleUpdateNotice(notice)}
                              className="px-3 py-1.5 text-xs font-bold text-white bg-blue-500 hover:bg-blue-600 rounded-lg flex items-center gap-1"
                            >
                              <Save size={12} /> 저장
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-3">
                          <p className="text-sm text-gray-600 whitespace-pre-wrap leading-relaxed">
                            {notice.text}
                          </p>
                          <div className="flex justify-end gap-2 mt-3 pt-3 border-t border-gray-100">
                            {isNoticeToday && (
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  startEditNotice(notice);
                                }}
                                className="px-2 py-1 bg-white border border-gray-200 text-gray-600 rounded-lg text-xs font-bold hover:bg-gray-50 flex items-center gap-1"
                              >
                                <PenLine size={12} /> 수정
                              </button>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
        <div className="mt-6 pt-4 border-t flex justify-center">
          <button
            onClick={() => setIsNoticeListOpen(false)}
            className="text-gray-500 hover:text-gray-800 font-medium"
          >
            닫기
          </button>
        </div>
      </Modal>
    </div>
  );
}