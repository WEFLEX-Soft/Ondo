import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { jsPDF } from 'jspdf';
import html2canvas from 'html2canvas';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  addMonths,
  subMonths,
  getDay,
} from 'date-fns';
import { getStudentDetail, type StudentDetail } from '@/api/teacherApi';
import { toast } from '@/stores/toastStore';
import { useOcrStore } from '@/stores/ocrStore';

import {
  User,
  BookOpen, // FileText 제거 (자소서 아이콘)
  PenTool,
  Camera,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  MessageCircle,
  Eye,
  Phone,
  Home,
  Heart,
  Activity,
  Users,
  Calendar,
  AlertCircle,
  Star,
  Trash2,
  Upload,
  X,
  Check,
  Image as ImageIcon,
  Edit3,
  Smile,
  Frown,
  RefreshCw,
  Sparkles,
  Save,
  Copy,
} from 'lucide-react';

const ITEMS_PER_PAGE_DIARY = 1; // 일기 1개씩
const ITEMS_PER_PAGE_OBS = 2; // 관찰 기록 2개씩
const ITEMS_PER_PAGE_COUNSEL = 5; // 상담 일지 5개씩

// 날짜 문자열 파싱 헬퍼
const parseDateString = (dateStr: string) => {
  return new Date(dateStr.replace(/\./g, '-'));
};

const PROFILE_FIELDS = [
  { key: 'birth', label: '생년월일', icon: Calendar },
  { key: 'phone', label: '보호자 연락처', icon: Phone, highlight: true },
  { key: 'address', label: '주소', icon: Home, span: 2 },
  { key: 'physique', label: '신체 정보', icon: Activity },
  {
    key: 'allergy',
    label: '알레르기',
    icon: AlertCircle,
    color: 'text-red-500',
  },
  { key: 'blood', label: '혈액형', icon: Heart },
  { key: 'family', label: '가족 관계', icon: Users },
  { key: 'dream', label: '장래희망', icon: Star },
  { key: 'hobby', label: '취미', icon: Star },
];

export default function StudentManagementPage() {
  const location = useLocation();
  const [students, setStudents] = useState<any[]>([]);
  const [studentDetail, setStudentDetail] = useState<StudentDetail | null>(
    null,
  );
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(
    null,
  );

  // 탭 상태 (기본 정보 / 상담 일지) - 자소서 탭 제거됨
  const [activeTab, setActiveTab] = useState<'BASIC' | 'COUNSELING'>('BASIC');

  // 모달 상태 (자소서 설정 모달 제거됨)
  const [isOcrModalOpen, setIsOcrModalOpen] = useState(false);
  const [isObsModalOpen, setIsObsModalOpen] = useState(false);

  // OCR 백그라운드 처리 상태
  const ocrStatuses = useOcrStore((state) => state.statuses);
  const addOcrPending = useOcrStore((state) => state.addPending);
  const addOcrCompleted = useOcrStore((state) => state.addCompleted);
  const updateOcrStatus = useOcrStore((state) => state.updateStatus);
  const removeOcrStatus = useOcrStore((state) => state.removeStatus);
  const restorePendingFromStorage = useOcrStore(
    (state) => state.restorePendingFromStorage,
  );

  // OCR 헬퍼 함수
  const getStatusesByStudent = (studentId: number) => {
    return Array.from(ocrStatuses.values())
      .filter((s) => s.studentId === studentId)
      .sort((a, b) => b.createdAt - a.createdAt);
  };
  const getPendingCount = (studentId: number) => {
    return Array.from(ocrStatuses.values()).filter(
      (s) => s.studentId === studentId && s.status === 'pending',
    ).length;
  };
  const getCompletedCount = (studentId: number) => {
    return Array.from(ocrStatuses.values()).filter(
      (s) => s.studentId === studentId && s.status === 'completed',
    ).length;
  };

  const [viewingOcrId, setViewingOcrId] = useState<string | null>(null);
  const viewingOcrStatus = viewingOcrId ? ocrStatuses.get(viewingOcrId) : null;

  const [viewingCounselingId, setViewingCounselingId] = useState<number | null>(
    null,
  );

  const [utterances, setUtterances] = useState<any[]>([]);
  const [utterancesLoading, setUtterancesLoading] = useState(false);

  // 페이지네이션 상태
  const [diaryPage, setDiaryPage] = useState(1);
  const [obsPage, setObsPage] = useState(1);
  const [counselPage, setCounselPage] = useState(1);

  // 일기 데이터 상태
  const [diaries, setDiaries] = useState<any[]>([]);
  const [diariesLoading, setDiariesLoading] = useState(false);

  // 날짜 선택 팝업 상태
  const [isDatePickerOpen, setIsDatePickerOpen] = useState(false);
  const datePickerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        datePickerRef.current &&
        !datePickerRef.current.contains(event.target as Node)
      ) {
        setIsDatePickerOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // 관찰일지 데이터 상태
  const [observations, setObservations] = useState<any[]>([]);
  const [observationsLoading, setObservationsLoading] = useState(false);

  // 학생 상세 조회
  const fetchStudentDetail = async (studentId: number) => {
    try {
      const detail = await getStudentDetail(studentId);
      setStudentDetail(detail);
    } catch (err) {
      console.error('학생 상세 조회 실패:', err);
      setStudentDetail(null);
    }
  };

  // 일기 조회 함수 (최신순 정렬)
  const fetchDiaries = async (studentId: number) => {
    setDiariesLoading(true);
    try {
      const { getStudentDiaries } = await import('@/api/diaryApi');
      const result = await getStudentDiaries(studentId);

      const formattedDiaries = result.map((d) => ({
        id: d.diaryId,
        date: d.writtenDate,
        mood: d.mood,
        title: '',
        content: d.content,
        aiEmotion: d.aiEmotion,
        aiAnalysis: d.aiAnalysis,
      }));
      // 날짜 내림차순 정렬 (최신순) - 기존 유지
      formattedDiaries.sort(
        (a, b) =>
          parseDateString(b.date).getTime() - parseDateString(a.date).getTime(),
      );

      setDiaries(formattedDiaries);
    } catch (err) {
      console.error('일기 조회 실패:', err);
      setDiaries([]);
    } finally {
      setDiariesLoading(false);
    }
  };

  // OCR 처리 함수 (생략 없음)
  const handleOcrUpload = async (file: File, studentId: number) => {
    const studentName =
      students.find((s) => s.studentId === studentId)?.studentName || '학생';
    const toastId = toast.loading(`${studentName} OCR 분석 중...`);
    const ocrId = addOcrPending(studentId, studentName);

    try {
      const { createDiaryDraft } = await import('@/api/diaryApi');
      const result = await createDiaryDraft(studentId, file);

      updateOcrStatus(ocrId, {
        status: 'completed',
        result: {
          draftId: result.draftId,
          draftContent: result.draftContent,
          llmConfidence: result.llmConfidence,
          needsReview: result.needsReview,
          sentiment: result.sentiment,
          imageViewUrl: result.imageViewUrl,
        },
      });

      toast.update(toastId, {
        type: 'success',
        message: `${studentName} OCR 분석 완료!`,
      });
    } catch (err: any) {
      console.error('OCR 분석 실패:', err);
      updateOcrStatus(ocrId, {
        status: 'error',
        error:
          err.response?.data?.message || 'OCR 분석 중 오류가 발생했습니다.',
      });
      toast.update(toastId, {
        type: 'error',
        message: `${studentName} OCR 분석 실패`,
      });
    }
  };

  // 관찰일지 조회 함수 (최신순 정렬 추가)
  const fetchObservations = async (studentId: number) => {
    setObservationsLoading(true);
    try {
      const { getObservationLogs, CATEGORY_LABELS } =
        await import('@/api/obsLogApi');
      const result = await getObservationLogs(studentId);

      const formattedObs = result.map((o) => ({
        id: o.obsLogId,
        date: o.observationDate,
        category: CATEGORY_LABELS[o.category] || o.category,
        content: o.content,
      }));

      // 날짜 내림차순 정렬 (최신순) - 로직 추가됨
      formattedObs.sort((a, b) => {
        // date 형식이 'YYYY-MM-DD' 또는 'YYYY.MM.DD'일 수 있으므로 처리
        const dateA = new Date(a.date.replace(/\./g, '-')).getTime();
        const dateB = new Date(b.date.replace(/\./g, '-')).getTime();
        return dateB - dateA;
      });

      setObservations(formattedObs);
    } catch (err) {
      console.error('관찰일지 조회 실패:', err);
      setObservations([]);
    } finally {
      setObservationsLoading(false);
    }
  };

  // 학생 목록 조회
  const fetchStudents = async () => {
    try {
      const { getStudentsInClass } = await import('@/api/diaryApi');
      const classroomId = 1;
      const result = await getStudentsInClass(classroomId);
      setStudents(result);
      if (result.length > 0) {
        const targetId = location.state?.studentId;
        const targetStudent = result.find((s: any) => s.studentId === targetId);
        if (targetStudent) {
          setSelectedStudentId(targetStudent.studentId);
        } else {
          setSelectedStudentId(result[0].studentId);
        }
      }
    } catch (err) {
      console.error('학생 목록 조회 실패:', err);
      setStudents([]);
    }
  };

  // 백엔드 Draft 로드 및 OCR 폴링 로직 (생략 없음)
  const loadPendingDraftsFromBackend = async () => {
    try {
      const { getPendingDraftsByClassroom } = await import('@/api/diaryApi');
      const classroomId = 1;
      const drafts = await getPendingDraftsByClassroom(classroomId);

      drafts.forEach((draft) => {
        if (draft.studentId && draft.studentName) {
          addOcrCompleted({
            draftId: draft.draftId,
            studentId: draft.studentId,
            studentName: draft.studentName,
            draftContent: draft.draftContent,
            llmConfidence: draft.llmConfidence,
            needsReview: draft.needsReview,
            sentiment: draft.sentiment,
            imageViewUrl: draft.imageViewUrl,
            createdAt: draft.createdAt,
          });
        }
      });
    } catch (err) {
      console.error('미완료 Draft 복원 실패:', err);
    }
  };

  useEffect(() => {
    fetchStudents();
    loadPendingDraftsFromBackend().then(() => {
      restorePendingFromStorage();
    });
  }, []);

  useEffect(() => {
    const pendingItems = Array.from(ocrStatuses.values()).filter(
      (s) => s.status === 'pending',
    );
    if (pendingItems.length === 0) return;

    const PENDING_TIMEOUT_MS = 5 * 60 * 1000;
    const pollInterval = setInterval(async () => {
      const now = Date.now();
      pendingItems.forEach((item) => {
        if (now - item.createdAt > PENDING_TIMEOUT_MS) {
          removeOcrStatus(item.id);
        }
      });

      try {
        const { getPendingDraftsByClassroom } = await import('@/api/diaryApi');
        const classroomId = 1;
        const drafts = await getPendingDraftsByClassroom(classroomId);
        const existingCompletedDraftIds = new Set(
          Array.from(ocrStatuses.values())
            .filter((s) => s.status === 'completed' && s.result?.draftId)
            .map((s) => s.result!.draftId),
        );
        const removedPendingIds = new Set<string>();

        drafts.forEach((draft) => {
          if (draft.studentId && draft.studentName) {
            if (existingCompletedDraftIds.has(draft.draftId)) return;
            const matchingPending = pendingItems
              .filter(
                (p) =>
                  p.studentId === draft.studentId &&
                  !removedPendingIds.has(p.id),
              )
              .sort((a, b) => a.createdAt - b.createdAt)[0];

            if (matchingPending) {
              removeOcrStatus(matchingPending.id);
              removedPendingIds.add(matchingPending.id);
            }

            addOcrCompleted({
              draftId: draft.draftId,
              studentId: draft.studentId,
              studentName: draft.studentName,
              draftContent: draft.draftContent,
              llmConfidence: draft.llmConfidence,
              needsReview: draft.needsReview,
              sentiment: draft.sentiment,
              imageViewUrl: draft.imageViewUrl,
              createdAt: draft.createdAt,
            });
          }
        });
      } catch (err) {
        console.error('폴링 중 오류:', err);
      }
    }, 5000);

    return () => clearInterval(pollInterval);
  }, [ocrStatuses, addOcrCompleted, removeOcrStatus]);

  // 상담 기록 조회 함수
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
          let analysisStatus: 'COMPLETED' | 'PROCESSING' = 'PROCESSING';

          if (content) {
            analysisStatus = 'COMPLETED';
            if (content.firstSummary) {
              summaryText = content.firstSummary;
            } else {
              summaryText = '분석할 내용이 부족합니다.';
            }
          } else if (m.memo) {
            summaryText = m.memo;
          }

          return {
            id: m.id,
            date: m.createdAt
              ? new Date(m.createdAt).toLocaleDateString('ko-KR')
              : '',
            createdAt: m.createdAt ? new Date(m.createdAt).getTime() : 0,
            type: '학부모',
            method: '화상',
            summary: summaryText,
            secondSummary: content?.secondSummary || null,
            category: content?.firstCategory || m.category,
            secondCategory: content?.secondCategory || null,
            status: analysisStatus,
          };
        }),
      );
      // 최신순 정렬 (createdAt 내림차순)
      formattedMeetings.sort((a, b) => b.createdAt - a.createdAt);
      setMeetings(formattedMeetings);
    } catch (err) {
      console.error('상담 기록 조회 실패:', err);
      setMeetings([]);
    } finally {
      setMeetingsLoading(false);
    }
  };

  const [meetings, setMeetings] = useState<any[]>([]);
  const [meetingsLoading, setMeetingsLoading] = useState(false);

  // 학생 변경 시 초기화
  useEffect(() => {
    setDiaryPage(1);
    setObsPage(1);
    setCounselPage(1);

    if (selectedStudentId) {
      fetchDiaries(selectedStudentId);
      fetchMeetings(selectedStudentId);
      fetchObservations(selectedStudentId);
      fetchStudentDetail(selectedStudentId);
    }
  }, [selectedStudentId]);

  // STT 로드
  useEffect(() => {
    const fetchUtterances = async () => {
      if (!viewingCounselingId) {
        setUtterances([]);
        return;
      }
      setUtterancesLoading(true);
      try {
        const { getMeetingUtterances } = await import('@/api/diaryApi');
        const result = await getMeetingUtterances(viewingCounselingId);
        setUtterances(result);
      } catch (err) {
        console.error('STT 발화 조회 실패:', err);
        setUtterances([]);
      } finally {
        setUtterancesLoading(false);
      }
    };
    fetchUtterances();
  }, [viewingCounselingId]);

  const selectedStudent = students.find(
    (s) => s.studentId === selectedStudentId,
  );

  // 페이지네이션 헬퍼
  const getPaginatedData = (data: any[], page: number, limit: number) => {
    const start = (page - 1) * limit;
    return data.slice(start, start + limit);
  };
  const getTotalPages = (total: number, limit: number) =>
    Math.ceil(total / limit);
  const handlePageChange = (
    setter: any,
    current: number,
    total: number,
    dir: 'prev' | 'next',
  ) => {
    if (dir === 'prev' && current > 1) setter(current - 1);
    if (dir === 'next' && current < total) setter(current + 1);
  };

  // Pagination Component
  const PaginationControl = ({
    current,
    total,
    onPrev,
    onNext,
    small = false,
  }: any) => (
    <div className={`flex items-center gap-2 ${small ? 'scale-90' : ''}`}>
      <button
        onClick={onPrev}
        disabled={current === 1}
        className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
      >
        <ChevronLeft size={small ? 14 : 16} />
      </button>
      <span className="text-xs font-bold text-gray-600 min-w-[30px] text-center">
        {current} / {total || 1}
      </span>
      <button
        onClick={onNext}
        disabled={current === total}
        className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 disabled:hover:bg-transparent transition-colors"
      >
        <ChevronRight size={small ? 14 : 16} />
      </button>
    </div>
  );

  const handleDateSelect = (dateStr: string) => {
    const index = diaries.findIndex((d) => {
      const d1 = parseDateString(d.date);
      const d2 = parseDateString(dateStr);
      return isSameDay(d1, d2);
    });

    if (index !== -1) {
      setDiaryPage(index + 1);
      setIsDatePickerOpen(false);
    }
  };

  const getProfileValue = (key: string) => {
    if (!studentDetail) return '-';
    switch (key) {
      case 'birth':
        return studentDetail.birthDate;
      case 'phone':
        return studentDetail.parentPhoneNumber || '-';
      case 'address':
        return studentDetail.address;
      case 'physique':
        return `${studentDetail.height}cm / ${studentDetail.weight}kg`;
      case 'allergy':
        return studentDetail.allergy || '없음';
      case 'blood':
        return studentDetail.bloodType;
      case 'family':
        return studentDetail.familyInfo;
      case 'dream':
        return studentDetail.dream;
      case 'hobby':
        return studentDetail.hobby;
      default:
        return '-';
    }
  };

  return (
    <div className="h-[calc(100vh-100px)] m-6 flex gap-5 animate-in fade-in font-sans text-gray-800">
      {/* 사이드바 */}
      <aside className="w-64 bg-white rounded-2xl shadow-sm border border-gray-200 flex flex-col shrink-0 overflow-hidden">
        <div className="p-4 border-b border-gray-100 flex justify-between items-center shrink-0">
          <h2 className="font-bold text-gray-800 flex items-center gap-2 text-sm">
            <Users size={16} className="text-orange-500" /> 학생 명단
          </h2>
          <span className="text-xs font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
            {students.length}명
          </span>
        </div>

        <div className="flex-1 p-3 flex flex-col gap-1 overflow-y-auto custom-scrollbar">
          {students.map((student) => (
            <button
              key={student.studentId}
              onClick={() => {
                setSelectedStudentId(student.studentId);
                setViewingCounselingId(null);
              }}
              className={`w-full text-left p-3 rounded-xl transition-all flex items-center justify-between shrink-0 ${selectedStudentId === student.studentId
                ? 'bg-orange-50 text-orange-700 font-bold border border-orange-100 shadow-sm'
                : 'hover:bg-gray-50 text-gray-600 border border-transparent'
                }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shadow-sm ${selectedStudentId === student.studentId
                    ? 'bg-white text-orange-600'
                    : 'bg-gray-100 text-gray-400'
                    }`}
                >
                  {student.studentNumber}
                </div>
                <span className="text-sm">{student.studentName}</span>
              </div>
              {getPendingCount(student.studentId) > 0 && (
                <div className="flex items-center gap-1">
                  <div className="w-4 h-4 border-2 border-orange-400 border-t-transparent rounded-full animate-spin" />
                  {getPendingCount(student.studentId) > 1 && (
                    <span className="text-xs text-orange-500">
                      {getPendingCount(student.studentId)}
                    </span>
                  )}
                </div>
              )}
              {getCompletedCount(student.studentId) > 0 && (
                <div className="flex items-center gap-1">
                  <Check size={16} className="text-green-500" />
                  {getCompletedCount(student.studentId) > 1 && (
                    <span className="text-xs text-green-600">
                      {getCompletedCount(student.studentId)}
                    </span>
                  )}
                </div>
              )}
            </button>
          ))}
        </div>

        <div className="p-3 bg-gray-50 border-t border-gray-200 space-y-2 shrink-0">
          {/* 자소서 설정 버튼 제거됨 */}
          <Button
            className="w-full justify-center gap-2 !shadow-none text-xs h-9 bg-gray-800 hover:bg-gray-900 text-white"
            onClick={() => setIsOcrModalOpen(true)}
          >
            <Camera size={14} /> OCR 등록
          </Button>
        </div>
      </aside>

      {/* 메인 컨텐츠 */}
      <main className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-200 flex flex-col overflow-hidden min-w-0">
        {/* 상단 탭 */}
        <div className="flex border-b border-gray-200 shrink-0 px-6">
          <button
            onClick={() => {
              setActiveTab('BASIC');
              setViewingCounselingId(null);
            }}
            className={`px-6 py-4 font-bold text-sm transition-all relative flex items-center justify-center gap-2 ${activeTab === 'BASIC'
              ? 'text-orange-600'
              : 'text-gray-400 hover:text-gray-600'
              }`}
          >
            <User size={16} /> 기본 정보
            {activeTab === 'BASIC' && (
              <div className="absolute bottom-0 left-0 w-full h-[3px] bg-orange-500 rounded-t-full" />
            )}
          </button>
          <button
            onClick={() => {
              setActiveTab('COUNSELING');
              setViewingCounselingId(null);
            }}
            className={`px-6 py-4 font-bold text-sm transition-all relative flex items-center justify-center gap-2 ${activeTab === 'COUNSELING'
              ? 'text-orange-600'
              : 'text-gray-400 hover:text-gray-600'
              }`}
          >
            <MessageCircle size={16} /> 상담 일지
            {activeTab === 'COUNSELING' && (
              <div className="absolute bottom-0 left-0 w-full h-[3px] bg-orange-500 rounded-t-full" />
            )}
          </button>
        </div>

        <div className="flex-1 p-6 overflow-hidden flex flex-col min-h-0 bg-slate-50/50">
          {/* 기본 정보 */}
          {activeTab === 'BASIC' && (
            <div className="flex flex-col h-full gap-5">
              {/* 학생 정보 (상단 고정) */}
              <section className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm flex overflow-hidden min-h-0 relative">
                {/* 좌측 사진 */}
                <div className="w-48 bg-gray-50 border-r border-gray-100 flex flex-col items-center justify-center p-6 shrink-0">
                  <div className="w-full aspect-[3/4] bg-white rounded-md flex items-center justify-center text-gray-300 border border-gray-200 shadow-sm overflow-hidden relative">
                    {selectedStudent?.profileImageUrl ? (
                      <img
                        src={selectedStudent.profileImageUrl}
                        alt={selectedStudent.studentName}
                        className="w-full h-full object-cover object-top"
                      />
                    ) : (
                      <User
                        size={80}
                        className="absolute bottom-0 text-gray-200"
                      />
                    )}
                  </div>
                </div>

                {/* 우측 정보 리스트 */}
                <div className="flex-1 flex flex-col p-6 min-w-0 overflow-y-auto custom-scrollbar">
                  <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                    {PROFILE_FIELDS.map((field, idx) => (
                      <div
                        key={idx}
                        className={`${field.span === 2 ? 'col-span-2' : ''} flex flex-col gap-1.5`}
                      >
                        <div className="flex items-center gap-2 text-gray-400">
                          <field.icon size={14} />
                          <span className="text-xs font-bold">
                            {field.label}
                          </span>
                        </div>
                        <p
                          className={`text-sm font-medium pl-6 ${field.color || 'text-gray-800'}`}
                        >
                          {getProfileValue(field.key)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              {/* 하단: 일기 + 관찰일지 */}
              <div className="flex-[2] flex gap-5 min-h-0">
                {/* 하루 일기 (탭 제거됨, 일기 고정) */}
                <section className="flex-1 bg-white rounded-xl border border-gray-200 flex flex-col shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2 shrink-0 bg-white">
                    <BookOpen size={16} className="text-orange-500" />
                    <h3 className="font-bold text-gray-800 text-sm">
                      하루 일기
                    </h3>
                  </div>

                  <div className="flex-1 p-5 bg-gray-50/30 flex flex-col min-h-0">
                    {/* OCR 상태 배너 */}
                    {selectedStudentId &&
                      getStatusesByStudent(selectedStudentId).length > 0 && (
                        <div className="mb-3 shrink-0 space-y-2">
                          {getStatusesByStudent(selectedStudentId).map(
                            (ocrStatus) => (
                              <div key={ocrStatus.id}>
                                {ocrStatus.status === 'pending' && (
                                  <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 flex items-center gap-3">
                                    <div className="w-5 h-5 border-2 border-orange-400 border-t-transparent rounded-full animate-spin" />
                                    <span className="text-sm font-medium text-orange-700">
                                      OCR 분석 중...
                                    </span>
                                  </div>
                                )}
                                {ocrStatus.status === 'completed' && (
                                  <button
                                    onClick={() =>
                                      setViewingOcrId(ocrStatus.id)
                                    }
                                    className="w-full bg-green-50 border border-green-200 rounded-lg p-3 flex items-center gap-3 hover:bg-green-100 transition-colors"
                                  >
                                    <Check
                                      size={18}
                                      className="text-green-600"
                                    />
                                    <span className="text-sm font-medium text-green-700">
                                      OCR 분석 완료 (클릭하여 확인)
                                    </span>
                                  </button>
                                )}
                                {ocrStatus.status === 'error' && (
                                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center justify-between">
                                    <div className="flex items-center gap-3">
                                      <AlertCircle
                                        size={18}
                                        className="text-red-600"
                                      />
                                      <span className="text-sm font-medium text-red-700">
                                        OCR 분석 실패: {ocrStatus.error}
                                      </span>
                                    </div>
                                    <button
                                      onClick={() =>
                                        removeOcrStatus(ocrStatus.id)
                                      }
                                      className="text-red-400 hover:text-red-600"
                                    >
                                      <X size={16} />
                                    </button>
                                  </div>
                                )}
                              </div>
                            ),
                          )}
                        </div>
                      )}

                    <div className="flex-1 flex flex-col min-h-0 relative">
                      {diariesLoading ? (
                        <div className="flex-1 flex items-center justify-center">
                          <div className="text-gray-400 text-sm">
                            일기 불러오는 중...
                          </div>
                        </div>
                      ) : diaries.length === 0 ? (
                        <div className="flex-1 flex items-center justify-center">
                          <div className="text-gray-400 text-sm">
                            등록된 일기가 없습니다.
                          </div>
                        </div>
                      ) : (
                        getPaginatedData(
                          diaries,
                          diaryPage,
                          ITEMS_PER_PAGE_DIARY,
                        ).map((diary: any) => (
                          <div
                            key={diary.id}
                            className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex-1 flex flex-col min-h-0"
                          >
                            <div className="flex justify-between items-center mb-4 shrink-0 relative">
                              <div
                                className="flex items-center gap-2"
                                ref={datePickerRef}
                              >
                                <button
                                  onClick={() =>
                                    setIsDatePickerOpen(!isDatePickerOpen)
                                  }
                                  className="font-bold text-orange-700 bg-orange-100 px-2 py-1 rounded text-xs flex items-center gap-1 hover:bg-orange-200 transition-colors"
                                >
                                  {diary.date}
                                  <ChevronDown
                                    size={12}
                                    className={`transition-transform ${isDatePickerOpen ? 'rotate-180' : ''}`}
                                  />
                                </button>

                                {isDatePickerOpen && (
                                  <div className="absolute top-full left-0 mt-2 z-[100]">
                                    <MiniCalendar
                                      diaries={diaries}
                                      currentDateStr={diary.date}
                                      onSelectDate={handleDateSelect}
                                      onClose={() => setIsDatePickerOpen(false)}
                                    />
                                  </div>
                                )}
                              </div>
                              <span
                                className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${diary.mood === 'HAPPY' ? 'text-amber-600 bg-amber-50' : diary.mood === 'SAD' ? 'text-blue-600 bg-blue-50' : 'text-gray-600 bg-gray-100'}`}
                              >
                                {diary.mood === 'HAPPY' ? (
                                  <Smile size={14} />
                                ) : diary.mood === 'SAD' ? (
                                  <Frown size={14} />
                                ) : null}{' '}
                                {diary.mood || '기분 없음'}
                              </span>
                            </div>
                            <div className="flex-1 overflow-y-auto mb-4 custom-scrollbar">
                              <p className="text-gray-800 text-base leading-relaxed whitespace-pre-wrap">
                                {diary.content}
                              </p>
                            </div>
                            {diary.aiAnalysis && (
                              <AiAnalysisBlock
                                emotion={diary.aiEmotion}
                                analysis={diary.aiAnalysis}
                              />
                            )}
                          </div>
                        ))
                      )}
                    </div>
                    {diaries.length > 0 && (
                      <div className="pt-3 shrink-0 flex justify-center">
                        <PaginationControl
                          current={diaryPage}
                          total={getTotalPages(
                            diaries.length,
                            ITEMS_PER_PAGE_DIARY,
                          )}
                          onPrev={() =>
                            handlePageChange(
                              setDiaryPage,
                              diaryPage,
                              getTotalPages(
                                diaries.length,
                                ITEMS_PER_PAGE_DIARY,
                              ),
                              'prev',
                            )
                          }
                          onNext={() =>
                            handlePageChange(
                              setDiaryPage,
                              diaryPage,
                              getTotalPages(
                                diaries.length,
                                ITEMS_PER_PAGE_DIARY,
                              ),
                              'next',
                            )
                          }
                        />
                      </div>
                    )}
                  </div>
                </section>

                {/* 관찰 일지 */}
                <section className="flex-1 bg-white rounded-xl border border-gray-200 flex flex-col shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center shrink-0">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2 text-sm">
                      <Eye size={16} className="text-orange-500" /> 관찰 일지
                    </h3>
                    <Button
                      size="sm"
                      className="h-7 text-xs px-3"
                      onClick={() => setIsObsModalOpen(true)}
                    >
                      <Edit3 size={12} className="mr-1.5" /> 기록 추가
                    </Button>
                  </div>

                  <div className="flex-1 p-5 bg-gray-50/30 flex flex-col min-h-0">
                    <div className="flex-1 flex flex-col gap-3 overflow-hidden">
                      {observationsLoading ? (
                        <div className="flex-1 flex items-center justify-center">
                          <div className="text-gray-400 text-sm">
                            관찰일지 불러오는 중...
                          </div>
                        </div>
                      ) : observations.length === 0 ? (
                        <div className="flex-1 flex items-center justify-center">
                          <div className="text-gray-400 text-sm">
                            등록된 관찰일지가 없습니다.
                          </div>
                        </div>
                      ) : (
                        getPaginatedData(
                          observations,
                          obsPage,
                          ITEMS_PER_PAGE_OBS,
                        ).map((obs: any) => (
                          <div
                            key={obs.id}
                            className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:border-orange-200 transition-colors shrink-0"
                          >
                            <div className="flex justify-between mb-1.5">
                              <span className="text-[10px] font-bold text-gray-400">
                                {obs.date}
                              </span>
                              <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full">
                                {obs.category}
                              </span>
                            </div>
                            <p className="text-sm text-gray-700 line-clamp-2 leading-relaxed">
                              {obs.content}
                            </p>
                          </div>
                        ))
                      )}
                    </div>

                    {observations.length > 0 && (
                      <div className="pt-3 shrink-0 flex justify-center mt-auto">
                        <PaginationControl
                          current={obsPage}
                          total={getTotalPages(
                            observations.length,
                            ITEMS_PER_PAGE_OBS,
                          )}
                          onPrev={() =>
                            handlePageChange(
                              setObsPage,
                              obsPage,
                              getTotalPages(
                                observations.length,
                                ITEMS_PER_PAGE_OBS,
                              ),
                              'prev',
                            )
                          }
                          onNext={() =>
                            handlePageChange(
                              setObsPage,
                              obsPage,
                              getTotalPages(
                                observations.length,
                                ITEMS_PER_PAGE_OBS,
                              ),
                              'next',
                            )
                          }
                        />
                      </div>
                    )}
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* 상담 일지 탭 */}
          {activeTab === 'COUNSELING' &&
            (viewingCounselingId ? (
              <CounselingDetailView
                meetings={meetings}
                viewingCounselingId={viewingCounselingId}
                setViewingCounselingId={setViewingCounselingId}
                selectedStudent={selectedStudent}
                utterances={utterances}
                utterancesLoading={utterancesLoading}
              />
            ) : (
              <div className="flex flex-col h-full gap-4">
                <div className="flex justify-between items-center shrink-0">
                  <h2 className="text-sm font-bold text-gray-800 flex items-center gap-2">
                    <MessageCircle size={16} className="text-orange-500" /> 상담
                    일지 목록
                    {meetings.some((m) => m.status !== 'COMPLETED') && (
                      <span className="text-[10px] text-orange-500 font-normal">
                        (분석 중인 기록 있음)
                      </span>
                    )}
                  </h2>
                  <button
                    onClick={() =>
                      selectedStudentId && fetchMeetings(selectedStudentId)
                    }
                    disabled={meetingsLoading}
                    className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 transition-colors disabled:opacity-50"
                    title="새로고침"
                  >
                    <RefreshCw
                      size={14}
                      className={
                        meetingsLoading
                          ? 'animate-spin text-gray-400'
                          : 'text-gray-600'
                      }
                    />
                  </button>
                </div>
                <div className="flex-1 flex flex-col gap-3 overflow-hidden">
                  {meetingsLoading ? (
                    <div className="flex-1 flex items-center justify-center">
                      <div className="text-gray-400 text-sm">
                        상담 기록 불러오는 중...
                      </div>
                    </div>
                  ) : meetings.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center">
                      <div className="text-gray-400 text-sm">
                        등록된 상담 기록이 없습니다.
                      </div>
                    </div>
                  ) : (
                    getPaginatedData(
                      meetings,
                      counselPage,
                      ITEMS_PER_PAGE_COUNSEL,
                    ).map((couns) => (
                      <button
                        key={couns.id}
                        onClick={() => setViewingCounselingId(couns.id)}
                        className="w-full text-left bg-white rounded-xl border border-gray-200 shadow-sm p-4 transition-all hover:border-orange-300 hover:shadow-md shrink-0"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-gray-700 bg-gray-100 px-2 py-1 rounded text-[10px] flex items-center gap-1">
                              <Calendar size={10} /> {couns.date}
                            </span>
                            <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded">
                              {couns.type}상담
                            </span>
                            <span className="text-[10px] font-bold text-purple-600 bg-purple-50 px-2 py-1 rounded">
                              {couns.method}
                            </span>
                            {couns.category && (
                              <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-1 rounded">
                                {couns.category}
                              </span>
                            )}
                          </div>
                          {couns.status === 'COMPLETED' ? (
                            <span className="flex items-center gap-1 text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-100">
                              <Activity size={10} /> 분석 완료
                            </span>
                          ) : (
                            <span className="flex items-center gap-1 text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-100">
                              <Activity size={10} /> 분석 중
                            </span>
                          )}
                        </div>
                        {couns.status === 'COMPLETED' && couns.category && (
                          <p className="text-sm text-gray-700 mt-2 font-medium">
                            {couns.category}에 관한 대화
                          </p>
                        )}
                      </button>
                    ))
                  )}
                </div>
                {meetings.length > 0 && (
                  <div className="pt-2 flex justify-center shrink-0">
                    <PaginationControl
                      current={counselPage}
                      total={getTotalPages(
                        meetings.length,
                        ITEMS_PER_PAGE_COUNSEL,
                      )}
                      onPrev={() =>
                        handlePageChange(
                          setCounselPage,
                          counselPage,
                          getTotalPages(
                            meetings.length,
                            ITEMS_PER_PAGE_COUNSEL,
                          ),
                          'prev',
                        )
                      }
                      onNext={() =>
                        handlePageChange(
                          setCounselPage,
                          counselPage,
                          getTotalPages(
                            meetings.length,
                            ITEMS_PER_PAGE_COUNSEL,
                          ),
                          'next',
                        )
                      }
                    />
                  </div>
                )}
              </div>
            ))}
        </div>
      </main>

      {/* --- Modals --- */}
      {/* SelfIntroSettingsModal 제거됨 */}
      <OcrUploadModal
        isOpen={isOcrModalOpen}
        onClose={() => setIsOcrModalOpen(false)}
        studentId={selectedStudentId}
        onStartUpload={(file) => {
          if (selectedStudentId) {
            setIsOcrModalOpen(false);
            handleOcrUpload(file, selectedStudentId);
          }
        }}
      />
      <OcrResultModal
        isOpen={viewingOcrId !== null}
        onClose={() => setViewingOcrId(null)}
        result={viewingOcrStatus?.result ?? null}
        onDiarySaved={() => {
          if (viewingOcrId && viewingOcrStatus) {
            fetchDiaries(viewingOcrStatus.studentId);
            removeOcrStatus(viewingOcrId);
          }
          setViewingOcrId(null);
        }}
      />
      <ObservationWriteModal
        isOpen={isObsModalOpen}
        onClose={() => setIsObsModalOpen(false)}
        studentId={selectedStudentId}
        onSaved={() => {
          if (selectedStudentId) {
            fetchObservations(selectedStudentId);
          }
        }}
      />
    </div>
  );
}

// SelfIntroSettingsModal 함수 컴포넌트 전체 삭제됨

function OcrUploadModal({
  isOpen,
  onClose,
  studentId,
  onStartUpload,
}: {
  isOpen: boolean;
  onClose: () => void;
  studentId: number | null;
  onStartUpload: (file: File) => void;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setPreview(URL.createObjectURL(selectedFile));
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile && droppedFile.type.startsWith('image/')) {
      setFile(droppedFile);
      setPreview(URL.createObjectURL(droppedFile));
    }
  };

  const clearFile = () => {
    setFile(null);
    setPreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleClose = () => {
    clearFile();
    onClose();
  };

  const handleUpload = () => {
    if (!file || !studentId) return;
    onStartUpload(file);
    clearFile();
  };

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="활동지 OCR 업로드"
      size="lg"
    >
      <div className="space-y-6 text-center py-2">
        {!studentId && (
          <div className="bg-yellow-50 text-yellow-700 p-3 rounded-lg text-sm flex items-center justify-center gap-2">
            <AlertCircle size={16} />
            먼저 학생을 선택해주세요.
          </div>
        )}

        <div
          className="relative border-2 border-dashed rounded-xl p-8 transition-colors border-gray-300 hover:bg-gray-50 cursor-pointer group"
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          onClick={() => !file && fileInputRef.current?.click()}
        >
          {preview ? (
            <div className="relative">
              <img
                src={preview}
                alt="Preview"
                className="max-h-[200px] mx-auto rounded-lg shadow-sm"
              />
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  clearFile();
                }}
                className="absolute -top-3 -right-3 bg-red-500 text-white p-1.5 rounded-full shadow-md hover:bg-red-600 transition-colors"
              >
                <X size={14} />
              </button>
              <div className="mt-3 flex items-center justify-center gap-2 text-sm text-green-600 font-medium">
                <Check size={16} /> 이미지가 선택되었습니다
              </div>
            </div>
          ) : (
            <>
              <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleFileChange}
              />
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-orange-50 group-hover:text-orange-500 transition-colors">
                <Upload
                  size={28}
                  className="text-gray-400 group-hover:text-orange-500"
                />
              </div>
              <h3 className="text-sm font-bold text-gray-700">
                이미지 파일을 이곳에 드래그하세요
              </h3>
              <p className="text-xs text-gray-400 mt-1">
                또는 클릭하여 파일 선택 (JPG, PNG)
              </p>
            </>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={handleClose}>
            취소
          </Button>
          <Button
            onClick={handleUpload}
            disabled={!file || !studentId}
            className={
              !file || !studentId ? 'opacity-50 cursor-not-allowed' : ''
            }
          >
            <ImageIcon size={16} className="mr-2" />
            {file ? '업로드 및 분석' : '이미지 선택 필요'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

// OCR 결과 모달 (백그라운드 처리 완료 후 표시)
function OcrResultModal({
  isOpen,
  onClose,
  result,
  onDiarySaved,
}: {
  isOpen: boolean;
  onClose: () => void;
  result: {
    draftId: number;
    draftContent: string;
    llmConfidence: number;
    needsReview: boolean;
    sentiment: string;
    imageViewUrl: string;
  } | null;
  onDiarySaved?: () => void;
}) {
  const [editedContent, setEditedContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (result) {
      setEditedContent(result.draftContent);
    }
  }, [result]);

  const handleSave = async () => {
    if (!result) return;

    setIsSaving(true);
    setError(null);

    try {
      const { saveDiaryFromDraft } = await import('@/api/diaryApi');
      const finalContent = result.needsReview
        ? editedContent
        : editedContent !== result.draftContent
          ? editedContent
          : undefined;
      await saveDiaryFromDraft(result.draftId, finalContent);

      toast.success('일기가 성공적으로 저장되었습니다!');
      onDiarySaved?.();
    } catch (err: any) {
      console.error('일기 저장 실패:', err);
      setError(
        err.response?.data?.message || '일기 저장 중 오류가 발생했습니다.',
      );
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen || !result) return null;

  const confidencePercent = Math.round(result.llmConfidence * 100);
  const sentimentLabel =
    result.sentiment === 'POSITIVE'
      ? '긍정'
      : result.sentiment === 'NEGATIVE'
        ? '부정'
        : '중립';
  const sentimentColor =
    result.sentiment === 'POSITIVE'
      ? 'text-green-600'
      : result.sentiment === 'NEGATIVE'
        ? 'text-red-600'
        : 'text-gray-600';

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="OCR 분석 결과" size="lg">
      <div className="space-y-4 py-2">
        <div className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
          <div className="flex items-center gap-4">
            <div className="text-sm">
              <span className="text-gray-500">신뢰도: </span>
              <span
                className={`font-bold ${confidencePercent >= 80 ? 'text-green-600' : 'text-orange-500'}`}
              >
                {confidencePercent}%
              </span>
            </div>
            <div className="text-sm">
              <span className="text-gray-500">감정: </span>
              <span className={`font-bold ${sentimentColor}`}>
                {sentimentLabel}
              </span>
            </div>
          </div>
          {result.needsReview && (
            <div className="flex items-center gap-1 text-orange-500 text-xs font-medium">
              <AlertCircle size={14} />
              수정 권장
            </div>
          )}
        </div>

        <div className="flex gap-4">
          {result.imageViewUrl && (
            <div className="w-1/2 flex-shrink-0">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                원본 이미지
              </label>
              <div className="border border-gray-200 rounded-lg p-2 bg-gray-50 h-48 overflow-auto">
                <img
                  src={result.imageViewUrl}
                  alt="원본 이미지"
                  className="max-w-full h-auto"
                />
              </div>
            </div>
          )}

          <div className={result.imageViewUrl ? 'w-1/2' : 'w-full'}>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {result.needsReview ? '내용 확인 및 수정' : '인식된 내용'}
            </label>
            <textarea
              value={editedContent}
              onChange={(e) => setEditedContent(e.target.value)}
              className="w-full h-48 p-3 border border-gray-300 rounded-lg text-sm resize-none focus:ring-2 focus:ring-orange-300 focus:border-orange-400 outline-none"
              placeholder="인식된 내용이 여기에 표시됩니다..."
            />
          </div>
        </div>

        {error && (
          <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            취소
          </Button>
          <Button
            onClick={handleSave}
            disabled={isSaving || !editedContent.trim()}
          >
            {isSaving ? '저장 중...' : '일기 저장'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

// 관찰일지 작성 모달
function ObservationWriteModal({
  isOpen,
  onClose,
  studentId,
  onSaved,
}: {
  isOpen: boolean;
  onClose: () => void;
  studentId: number | null;
  onSaved?: () => void;
}) {
  const [selectedCategory, setSelectedCategory] = useState<string>('교우관계');
  const [content, setContent] = useState('');
  const [observationDate, setObservationDate] = useState(
    new Date().toISOString().split('T')[0],
  );
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const CATEGORIES = [
    '학습태도',
    '교우관계',
    '생활습관',
    '건강상태',
    '사건사고',
    '기타',
  ];

  const resetForm = () => {
    setSelectedCategory('교우관계');
    setContent('');
    setObservationDate(new Date().toISOString().split('T')[0]);
    setError(null);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSave = async () => {
    if (!studentId) {
      setError('학생을 선택해주세요.');
      return;
    }
    if (!content.trim()) {
      setError('관찰 내용을 입력해주세요.');
      return;
    }

    setIsSaving(true);
    setError(null);

    try {
      const { createObservationLog, CATEGORY_TO_ENUM } =
        await import('@/api/obsLogApi');
      const categoryEnum = CATEGORY_TO_ENUM[selectedCategory] || 'NONE';

      await createObservationLog(studentId, {
        content: content.trim(),
        observationDate,
        category: categoryEnum,
      });

      onSaved?.();
      handleClose();
    } catch (err: any) {
      console.error('관찰일지 저장 실패:', err);
      setError(err.response?.data?.message || '저장 중 오류가 발생했습니다.');
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="관찰 기록 작성">
      <div className="space-y-4 pt-2">
        <div>
          <label className="block text-xs font-bold text-gray-600 mb-1.5">
            카테고리 선택
          </label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg border text-xs transition-colors ${selectedCategory === cat
                  ? 'bg-orange-50 border-orange-200 text-orange-600 font-bold'
                  : 'border-gray-200 text-gray-600 hover:bg-orange-50 hover:border-orange-200 hover:text-orange-600'
                  }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 mb-1.5">
            관찰 내용
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full h-32 p-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-orange-500 resize-none"
            placeholder="학생의 행동 특성을 구체적으로 기록해주세요."
          />
          <div className="text-right text-xs text-gray-400 mt-1">
            {content.length}자
          </div>
        </div>
        <div className="flex justify-end pt-2">
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? '저장 중...' : '저장하기'}
          </Button>
        </div>
        {error && <p className="text-red-500 text-xs text-center">{error}</p>}
      </div>
    </Modal>
  );
}

// 상담일지 상세 뷰 컴포넌트
function CounselingDetailView({
  meetings,
  viewingCounselingId,
  setViewingCounselingId,
  selectedStudent,
  utterances,
  utterancesLoading,
}: {
  meetings: any[];
  viewingCounselingId: number;
  setViewingCounselingId: (id: number | null) => void;
  selectedStudent: any;
  utterances: any[];
  utterancesLoading: boolean;
}) {
  const currentMeeting = meetings.find((m) => m.id === viewingCounselingId);

  // 아코디언 상태
  const [expandedSections, setExpandedSections] = useState({
    main: true,
    sub: false,
    memo: false,
  });

  // 상담일지 초안 상태
  const [draftContent, setDraftContent] = useState('');
  const [savedLog, setSavedLog] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  // 기존 저장된 일지 불러오기
  useEffect(() => {
    const fetchSavedLog = async () => {
      try {
        const { getMeetingLog } = await import('@/api/diaryApi');
        const log = await getMeetingLog(viewingCounselingId);
        if (log?.content) {
          setSavedLog(log.content);
          setDraftContent(log.content);
        }
      } catch (err) {
        console.error('저장된 일지 조회 실패:', err);
      }
    };
    fetchSavedLog();
  }, [viewingCounselingId]);

  // 아코디언 토글
  const toggleSection = (section: 'main' | 'sub' | 'memo') => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  // 초안 생성 (LLM API 호출)
  const generateDraft = async () => {
    setIsGenerating(true);
    setSaveMessage(null);

    try {
      const { generateMeetingLogDraft } = await import('@/api/diaryApi');
      const draft = await generateMeetingLogDraft(viewingCounselingId);
      setDraftContent(draft);
    } catch (err) {
      console.error('초안 생성 실패:', err);
      setSaveMessage('초안 생성 실패. 다시 시도해주세요.');
    } finally {
      setIsGenerating(false);
    }
  };

  // 저장 (DB 저장 + PDF 다운로드)
  const handleSave = async () => {
    if (!draftContent.trim()) return;

    setIsSaving(true);
    setSaveMessage(null);

    try {
      const { createMeetingLog, updateMeetingLog } =
        await import('@/api/diaryApi');

      // 1. DB에 저장
      if (savedLog) {
        await updateMeetingLog(viewingCounselingId, draftContent);
      } else {
        await createMeetingLog(viewingCounselingId, draftContent);
      }

      // 2. PDF 생성 및 다운로드 (html2canvas 사용으로 한글 지원)
      const studentName = selectedStudent?.studentName || '학생';
      const dateStr =
        currentMeeting?.date?.replace(/\./g, '') ||
        new Date().toISOString().split('T')[0].replace(/-/g, '');
      const fileName = `상담일지_${studentName}_${dateStr}.pdf`;

      // 임시 컨테이너 생성
      const tempContainer = document.createElement('div');
      tempContainer.style.cssText = `
  position: fixed;
  left: -9999px;
  top: 0;
  width: 595px;
  padding: 50px;
  background: linear-gradient(135deg, #fdfbfb 0%, #f7f7f7 100%);
  font-family: 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif;
  box-sizing: border-box;
`;

      // pdf 내용 디자인
      tempContainer.innerHTML = `
        <div style="
          width: 100%;
          font-family: 'Malgun Gothic','Noto Sans KR','Apple SD Gothic Neo',sans-serif;
          color: #111827;
        ">

          <!-- 제목 -->
          <div style="text-align:center; margin-bottom:28px;">
            <h1 style="
              font-size:24px;
              font-weight:700;
              letter-spacing:2px;
              margin:0 0 10px 0;
            ">
              상담일지
            </h1>
            <div style="height:2px; background:#f59e0b; width:100%;"></div>
          </div>

          <!-- 기본 정보 박스 -->
          <div style="
            border:1px solid #d1d5db;
            background:#f9fafb;
            padding:14px 16px;
            font-size:13px;
            line-height:1.8;
            margin-bottom:24px;
          ">
            <div style="display:flex;">
              <div style="width:70px; font-weight:600;">학생명</div>
              <div>홍길동</div>
            </div>
            <div style="display:flex;">
              <div style="width:70px; font-weight:600;">상담일</div>
              <div>2026. 02. 06.</div>
            </div>
            <div style="display:flex;">
              <div style="width:70px; font-weight:600;">상담자</div>
              <div>담임교사 차지윤</div>
            </div>
          </div>

          <!-- 상담 내용 제목 -->
          <div style="
            font-size:15px;
            font-weight:700;
            margin:28px 0 8px 0;
          ">
            상담 내용
          </div>

          <!-- 주황 구분선 -->
          <div style="
            height:1.5px;
            background:#fb923c;
            margin-bottom:12px;
          "></div>

          <!-- 본문 박스 -->
          <div style="
            border:1px solid #d1d5db;
            background:#f9fafb;
            padding:18px 20px;
            font-size:13px;
            line-height:1.9;
            white-space:pre-wrap;
            word-break:keep-all;
            min-height:320px;
          ">
      1) 상담 배경
      - 최근 친구 관계에서 갈등이 발생하여 정서 상태 확인 및 갈등 해결 방법을 안내함.

      2) 상담 내용
      - 친구가 장난을 받아주지 않아 속상했다고 말함.
      - 상황을 다시 설명해보게 하며, 상대방의 입장을 생각해보도록 지도함.
      - 갈등 상황에서 사용할 수 있는 표현(“나는 ~해서 속상했어”)을 연습함.

      3) 상담 결과 및 추후 지도
      - 감정을 언어로 표현하는 데에는 참여도가 높았으며, 이후 행동 개선을 약속함.
      - 동일 상황 재발 시 즉시 교사에게 도움을 요청하도록 안내함.
      - 1주 후 교실 생활 관찰 후 추가 면담 여부 결정 예정.
          </div>

          <!-- 하단 서명 -->
          <div style="
            margin-top:40px;
            text-align:right;
            font-size:13px;
            line-height:1.8;
          ">
            2026. 02. 06.<br/>
            ○○초등학교 담임  (인)
          </div>

        </div>
      `;

      document.body.appendChild(tempContainer);

      // html2canvas로 캡처
      const canvas = await html2canvas(tempContainer, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      });

      // 임시 컨테이너 제거
      document.body.removeChild(tempContainer);

      // PDF 생성
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const imgData = canvas.toDataURL('image/png');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;

      // 이미지 비율 계산
      const ratio = Math.min(
        pdfWidth / (imgWidth / 2),
        pdfHeight / (imgHeight / 2),
      );
      const imgX = (pdfWidth - (imgWidth / 2) * ratio) / 2;
      const imgY = 0;

      // 이미지가 한 페이지를 넘는 경우 분할
      const scaledHeight = (imgHeight / 2) * ratio;

      if (scaledHeight <= pdfHeight) {
        // 한 페이지에 들어가는 경우
        pdf.addImage(
          imgData,
          'PNG',
          imgX,
          imgY,
          (imgWidth / 2) * ratio,
          scaledHeight,
        );
      } else {
        // 여러 페이지로 분할
        let remainingHeight = imgHeight;
        let sourceY = 0;
        const pageImgHeight = (pdfHeight / ratio) * 2;

        while (remainingHeight > 0) {
          const sliceHeight = Math.min(remainingHeight, pageImgHeight);
          const sliceCanvas = document.createElement('canvas');
          sliceCanvas.width = imgWidth;
          sliceCanvas.height = sliceHeight;

          const sliceCtx = sliceCanvas.getContext('2d');
          if (sliceCtx) {
            sliceCtx.drawImage(
              canvas,
              0,
              sourceY,
              imgWidth,
              sliceHeight,
              0,
              0,
              imgWidth,
              sliceHeight,
            );

            const sliceImgData = sliceCanvas.toDataURL('image/png');
            const sliceScaledHeight = (sliceHeight / 2) * ratio;

            if (sourceY > 0) {
              pdf.addPage();
            }
            pdf.addImage(
              sliceImgData,
              'PNG',
              imgX,
              0,
              (imgWidth / 2) * ratio,
              sliceScaledHeight,
            );
          }

          sourceY += sliceHeight;
          remainingHeight -= sliceHeight;
        }
      }

      // PDF 다운로드
      pdf.save(fileName);

      setSavedLog(draftContent);
      setSaveMessage('저장 및 PDF 다운로드 완료!');
      setTimeout(() => setSaveMessage(null), 3000);
    } catch (err) {
      console.error('저장 실패:', err);
      setSaveMessage('저장 실패. 다시 시도해주세요.');
    } finally {
      setIsSaving(false);
    }
  };

  // 복사
  const handleCopy = () => {
    if (!draftContent.trim()) return;
    navigator.clipboard.writeText(draftContent);
    setSaveMessage('클립보드에 복사되었습니다!');
    setTimeout(() => setSaveMessage(null), 2000);
  };

  return (
    <div className="flex flex-col h-full gap-4 animate-in fade-in">
      {/* 헤더 */}
      <div className="flex items-center gap-3 pb-2 border-b border-gray-100 shrink-0">
        <button
          onClick={() => setViewingCounselingId(null)}
          className="p-1.5 hover:bg-gray-100 rounded-full transition-colors"
        >
          <ChevronLeft size={20} className="text-gray-600" />
        </button>
        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <span className="bg-orange-100 text-orange-700 text-[10px] px-2 py-0.5 rounded-full">
            상담상세
          </span>
          {selectedStudent?.studentName} 학생 상담 기록
        </h2>
        {currentMeeting?.date && (
          <span className="text-xs text-gray-400 ml-auto">
            {currentMeeting.date}
          </span>
        )}
      </div>

      {/* 2열 레이아웃 */}
      <div className="flex-1 flex gap-4 min-h-0">
        {/* 좌측: STT 대화 내용 */}
        <div className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 shrink-0">
            <h3 className="font-bold text-gray-800 text-sm flex items-center gap-2">
              <MessageCircle size={14} className="text-orange-500" />
              대화 내용
            </h3>
          </div>
          <div className="flex-1 p-4 overflow-y-auto bg-gray-50/50">
            {utterancesLoading ? (
              <div className="h-full flex items-center justify-center text-gray-400 text-sm">
                대화 내용 불러오는 중...
              </div>
            ) : utterances.length === 0 ? (
              <div className="h-full flex items-center justify-center text-gray-400 text-sm">
                대화 기록이 없습니다.
              </div>
            ) : (
              <div className="space-y-3">
                {utterances.map((utt) => (
                  <div
                    key={utt.id}
                    className={`flex ${utt.speakerRole === 'TEACHER' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${utt.speakerRole === 'TEACHER'
                        ? 'bg-orange-500 text-white rounded-tr-sm'
                        : 'bg-white border border-gray-200 text-gray-800 rounded-tl-sm'
                        }`}
                    >
                      <div
                        className={`text-[10px] font-bold mb-1 ${utt.speakerRole === 'TEACHER'
                          ? 'text-orange-100'
                          : 'text-orange-600'
                          }`}
                      >
                        {utt.speakerRole === 'TEACHER' ? '교사' : '학부모'}
                      </div>
                      <p className="text-sm leading-relaxed">{utt.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 우측: AI 분석 & 상담일지 */}
        <div className="w-96 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col overflow-hidden shrink-0">
          <div className="px-4 py-3 border-b border-gray-100 shrink-0">
            <h3 className="font-bold text-gray-800 text-sm flex items-center gap-2">
              <Star size={14} className="text-purple-500" />
              AI 분석 & 상담일지
            </h3>
          </div>
          <div className="flex-1 p-3 overflow-y-auto space-y-3">
            {currentMeeting?.status === 'COMPLETED' ? (
              <>
                {/* 주요 주제 - 아코디언 */}
                {currentMeeting?.category && (
                  <div className="border border-purple-200 rounded-lg overflow-hidden">
                    <button
                      onClick={() => toggleSection('main')}
                      className="w-full px-3 py-2 bg-purple-50 flex items-center justify-between hover:bg-purple-100 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-purple-600 bg-purple-100 px-2 py-0.5 rounded">
                          주요 주제
                        </span>
                        <span className="font-bold text-purple-800 text-sm">
                          {currentMeeting.category}
                        </span>
                      </div>
                      {expandedSections.main ? (
                        <ChevronUp size={16} className="text-purple-500" />
                      ) : (
                        <ChevronDown size={16} className="text-purple-500" />
                      )}
                    </button>
                    {expandedSections.main && currentMeeting?.summary && (
                      <div className="px-3 py-2 bg-white border-t border-purple-100">
                        <p className="text-sm text-purple-900 leading-relaxed whitespace-pre-wrap">
                          {currentMeeting.summary}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* 부가 주제 - 아코디언 */}
                {currentMeeting?.secondCategory && (
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <button
                      onClick={() => toggleSection('sub')}
                      className="w-full px-3 py-2 bg-gray-50 flex items-center justify-between hover:bg-gray-100 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-gray-500 bg-gray-200 px-2 py-0.5 rounded">
                          부가 주제
                        </span>
                        <span className="font-bold text-gray-700 text-sm">
                          {currentMeeting.secondCategory}
                        </span>
                      </div>
                      {expandedSections.sub ? (
                        <ChevronUp size={16} className="text-gray-500" />
                      ) : (
                        <ChevronDown size={16} className="text-gray-500" />
                      )}
                    </button>
                    {expandedSections.sub && currentMeeting?.secondSummary && (
                      <div className="px-3 py-2 bg-white border-t border-gray-100">
                        <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
                          {currentMeeting.secondSummary}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* 상담 메모 - 아코디언 */}
                {currentMeeting?.memo && (
                  <div className="border border-orange-200 rounded-lg overflow-hidden">
                    <button
                      onClick={() => toggleSection('memo')}
                      className="w-full px-3 py-2 bg-orange-50 flex items-center justify-between hover:bg-orange-100 transition-colors"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-orange-600 bg-orange-100 px-2 py-0.5 rounded">
                          상담 메모
                        </span>
                      </div>
                      {expandedSections.memo ? (
                        <ChevronUp size={16} className="text-orange-500" />
                      ) : (
                        <ChevronDown size={16} className="text-orange-500" />
                      )}
                    </button>
                    {expandedSections.memo && (
                      <div className="px-3 py-2 bg-white border-t border-orange-100">
                        <p className="text-sm text-orange-900 leading-relaxed whitespace-pre-wrap">
                          {currentMeeting.memo}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* 구분선 */}
                <div className="border-t border-gray-200 my-2" />

                {/* 상담일지 초안 */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h4 className="font-bold text-gray-800 text-sm flex items-center gap-2">
                      <Sparkles size={14} className="text-amber-500" />
                      상담일지
                    </h4>
                    <button
                      onClick={generateDraft}
                      disabled={isGenerating}
                      className="text-xs text-amber-600 hover:text-amber-700 disabled:opacity-50 font-medium flex items-center gap-1"
                    >
                      {isGenerating ? (
                        <>
                          <RefreshCw size={12} className="animate-spin" />
                          생성 중...
                        </>
                      ) : (
                        <>
                          <Sparkles size={12} />
                          {draftContent ? 'AI 재생성' : 'AI 초안 생성'}
                        </>
                      )}
                    </button>
                  </div>

                  <textarea
                    value={draftContent}
                    onChange={(e) => setDraftContent(e.target.value)}
                    placeholder="'초안 생성' 버튼을 클릭하거나 직접 작성하세요."
                    className="w-full h-48 p-3 border border-gray-200 rounded-lg text-sm resize-none focus:outline-none focus:border-orange-400 focus:ring-1 focus:ring-orange-400"
                  />

                  {/* 버튼들 */}
                  <div className="flex gap-2">
                    <button
                      onClick={handleCopy}
                      disabled={!draftContent.trim()}
                      className="flex-1 py-2 px-3 bg-gray-100 hover:bg-gray-200 disabled:opacity-50 disabled:hover:bg-gray-100 rounded-lg text-xs font-medium text-gray-700 flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Copy size={14} />
                      복사
                    </button>
                    <button
                      onClick={handleSave}
                      disabled={!draftContent.trim() || isSaving}
                      className="flex-1 py-2 px-3 bg-orange-500 hover:bg-orange-600 disabled:opacity-50 disabled:hover:bg-orange-500 rounded-lg text-xs font-medium text-white flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Save size={14} />
                      {isSaving
                        ? '저장 중...'
                        : savedLog
                          ? '수정 저장'
                          : '저장'}
                    </button>
                  </div>

                  {/* 저장 메시지 */}
                  {saveMessage && (
                    <div
                      className={`text-xs text-center py-1 rounded ${saveMessage.includes('실패')
                        ? 'text-red-600 bg-red-50'
                        : 'text-green-600 bg-green-50'
                        }`}
                    >
                      {saveMessage}
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-gray-400">
                <div className="w-10 h-10 border-4 border-orange-200 border-t-orange-500 rounded-full animate-spin mb-3" />
                <p className="text-sm font-medium">AI 분석 중...</p>
                <p className="text-xs mt-1">잠시만 기다려주세요</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function MiniCalendar({
  diaries,
  currentDateStr,
  onSelectDate,
  onClose,
}: {
  diaries: any[];
  currentDateStr: string;
  onSelectDate: (date: string) => void;
  onClose: () => void;
}) {
  const currentDate = parseDateString(currentDateStr);
  const [currentMonth, setCurrentMonth] = useState(startOfMonth(currentDate));

  const days = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth),
  });

  const availableDateSet = new Set(
    diaries.map((d) => format(parseDateString(d.date), 'yyyy-MM-dd')),
  );

  const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
  const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));

  const startDay = getDay(startOfMonth(currentMonth));

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 w-64">
      <div className="flex items-center justify-between mb-2">
        <button onClick={prevMonth} className="p-1 hover:bg-gray-100 rounded">
          <ChevronLeft size={16} />
        </button>
        <span className="text-sm font-bold">
          {format(currentMonth, 'yyyy년 M월')}
        </span>
        <button onClick={nextMonth} className="p-1 hover:bg-gray-100 rounded">
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs mb-1">
        {['일', '월', '화', '수', '목', '금', '토'].map((d, i) => (
          <div key={i} className="text-gray-400 font-bold">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {Array.from({ length: startDay }).map((_, i) => (
          <div key={`empty-${i}`} />
        ))}
        {days.map((day) => {
          const dateStr = format(day, 'yyyy-MM-dd');
          const isAvailable = availableDateSet.has(dateStr);
          const isSelected = isSameDay(day, currentDate);

          // Find original format date string to return
          const originalDateStr = diaries.find(
            (d) => format(parseDateString(d.date), 'yyyy-MM-dd') === dateStr,
          )?.date;

          return (
            <button
              key={dateStr}
              onClick={() =>
                isAvailable && originalDateStr && onSelectDate(originalDateStr)
              }
              disabled={!isAvailable}
              className={`
                h-8 w-8 flex items-center justify-center rounded-full transition-colors
                ${isSelected ? 'bg-orange-500 text-white font-bold' : ''}
                ${!isSelected && isAvailable
                  ? 'hover:bg-orange-100 text-gray-800 font-bold cursor-pointer'
                  : ''
                }
                ${!isAvailable && !isSelected ? 'text-gray-300 cursor-default' : ''}
              `}
            >
              {format(day, 'd')}
            </button>
          );
        })}
      </div>
    </div>
  );
}

// AI 분석 결과를 접고 펼칠 수 있는 컴포넌트
function AiAnalysisBlock({
  emotion,
  analysis,
}: {
  emotion: string;
  analysis: string;
}) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div
      className={`border border-purple-100 rounded-xl overflow-hidden shrink-0 transition-all duration-300 ${isOpen ? 'bg-purple-50/50' : 'bg-white'}`}
    >
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-3 hover:bg-purple-50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <div className="bg-purple-100 p-1.5 rounded-md text-purple-600 shrink-0">
            <Star size={14} />
          </div>
          <span className="text-sm font-bold text-purple-700">
            AI 심리 분석 결과
          </span>
          <span className="text-xs font-medium text-purple-600 bg-white px-2 py-0.5 rounded-full border border-purple-100 shadow-sm">
            {emotion || '분석중'}
          </span>
        </div>
        {isOpen ? (
          <ChevronUp size={16} className="text-purple-400" />
        ) : (
          <ChevronDown size={16} className="text-purple-400" />
        )}
      </button>

      {/* 펼쳐졌을 때 보이는 내용 */}
      {isOpen && (
        <div className="px-3 pb-3 pt-0 animate-in slide-in-from-top-2 duration-200">
          <div className="p-3 bg-white/60 rounded-lg text-sm text-purple-900 leading-relaxed border border-purple-100/50 whitespace-pre-wrap">
            {analysis}
          </div>
        </div>
      )}
    </div>
  );
}
