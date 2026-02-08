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
  isSameDay,
  addMonths,
  subMonths,
  getDay,
} from 'date-fns';
import { getStudentDetail, type StudentDetail } from '@/api/teacherApi';
import type { CategorySummary } from '@/api/diaryApi';
import { toast } from '@/stores/toastStore';
import { useOcrStore } from '@/stores/ocrStore';

import {
  User,
  BookOpen,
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
  Check,
  Image as ImageIcon,
  Edit3,
  Smile,
  Frown,
  RefreshCw,
  Sparkles,
  Save,
  Copy,
  AlertTriangle,
  MoreHorizontal,
  X,
  Upload,
} from 'lucide-react';

const ITEMS_PER_PAGE_DIARY = 1;
const ITEMS_PER_PAGE_OBS = 2;
const ITEMS_PER_PAGE_COUNSEL = 5;

const OBS_CATEGORY_STYLES: Record<string, string> = {
  학습태도: 'bg-blue-50 text-blue-700 border-blue-200',
  교우관계: 'bg-green-50 text-green-700 border-green-200',
  생활습관: 'bg-purple-50 text-purple-700 border-purple-200',
  건강상태: 'bg-red-50 text-red-700 border-red-200',
  사건사고: 'bg-orange-50 text-orange-700 border-orange-200',
  기타: 'bg-gray-50 text-gray-700 border-gray-200',
};

const parseDateString = (dateStr: string) => {
  return new Date(dateStr.replace(/\./g, '-'));
};

interface ProfileField {
  key: string;
  label: string;
  icon: any;
  span?: number;
  highlight?: boolean;
  color?: string;
}

const PROFILE_FIELDS: ProfileField[] = [
  { key: 'birth', label: '생년월일', icon: Calendar },
  { key: 'phone', label: '보호자 연락처', icon: Phone, highlight: true },
  { key: 'address', label: '주소', icon: Home, span: 2 },
  { key: 'physique', label: '신체 정보', icon: Activity },
  { key: 'allergy', label: '알레르기', icon: AlertCircle },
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
  const [activeTab, setActiveTab] = useState<'BASIC' | 'COUNSELING'>('BASIC');

  const [isOcrModalOpen, setIsOcrModalOpen] = useState(false);
  const [isObsModalOpen, setIsObsModalOpen] = useState(false);
  const [selectedObsForEdit, setSelectedObsForEdit] = useState<any | null>(
    null,
  );
  const [viewingObsDetail, setViewingObsDetail] = useState<any | null>(null);

  const ocrStatuses = useOcrStore((state) => state.statuses);
  const addOcrPending = useOcrStore((state) => state.addPending);
  const addOcrCompleted = useOcrStore((state) => state.addCompleted);
  const updateOcrStatus = useOcrStore((state) => state.updateStatus);
  const removeOcrStatus = useOcrStore((state) => state.removeStatus);
  const restorePendingFromStorage = useOcrStore(
    (state) => state.restorePendingFromStorage,
  );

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

  const [diaryPage, setDiaryPage] = useState(1);
  const [obsPage, setObsPage] = useState(1);
  const [counselPage, setCounselPage] = useState(1);

  const [diaries, setDiaries] = useState<any[]>([]);
  const [diariesLoading, setDiariesLoading] = useState(false);
  const [observations, setObservations] = useState<any[]>([]);
  const [observationsLoading, setObservationsLoading] = useState(false);
  const [meetings, setMeetings] = useState<any[]>([]);
  const [meetingsLoading, setMeetingsLoading] = useState(false);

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
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchStudentDetail = async (studentId: number) => {
    try {
      const detail = await getStudentDetail(studentId);
      setStudentDetail(detail);
    } catch (err) {
      console.error('학생 상세 조회 실패:', err);
      setStudentDetail(null);
    }
  };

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
      formattedObs.sort((a, b) => {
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

  const fetchStudents = async () => {
    try {
      const { getStudentsInClass } = await import('@/api/diaryApi');
      const result = await getStudentsInClass(1);
      setStudents(result);
      if (result.length > 0) {
        const targetId = location.state?.studentId;
        const targetStudent = result.find((s: any) => s.studentId === targetId);
        setSelectedStudentId(
          targetStudent ? targetStudent.studentId : result[0].studentId,
        );
      }
    } catch (err) {
      console.error('학생 목록 조회 실패:', err);
      setStudents([]);
    }
  };

  const loadPendingDraftsFromBackend = async () => {
    try {
      const { getPendingDraftsByClassroom } = await import('@/api/diaryApi');
      const drafts = await getPendingDraftsByClassroom(1);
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
      console.error(err);
    }
  };

  useEffect(() => {
    fetchStudents();
    loadPendingDraftsFromBackend().then(() => restorePendingFromStorage());
  }, []);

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
          let analysisStatus = 'PROCESSING';
          let categoryLabel = null;

          if (content) {
            analysisStatus = 'COMPLETED';
            const safeContent = content as any;

            if (safeContent.categories && safeContent.categories.length > 0) {
              summaryText = safeContent.categories[0].summary;
              categoryLabel =
                safeContent.categories.length > 1
                  ? `${safeContent.categories[0].category} 외 ${safeContent.categories.length - 1}건`
                  : safeContent.categories[0].category;
            } else {
              summaryText = '내용 부족';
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
            categories: (content as any)?.categories || null,
            category: categoryLabel,
            status: analysisStatus,
          };
        }),
      );
      formattedMeetings.sort((a, b) => b.createdAt - a.createdAt);
      setMeetings(formattedMeetings);
    } catch (err) {
      console.error(err);
      setMeetings([]);
    } finally {
      setMeetingsLoading(false);
    }
  };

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
        console.error(err);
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
    const index = diaries.findIndex((d) =>
      isSameDay(parseDateString(d.date), parseDateString(dateStr)),
    );
    if (index !== -1) {
      setDiaryPage(Math.floor(index / ITEMS_PER_PAGE_DIARY) + 1);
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

  const getAllergyColor = (allergy: string | undefined) => {
    if (!allergy || ['없음', 'None', '-', 'none'].includes(allergy)) {
      return 'text-gray-800';
    }
    return 'text-red-500 font-bold';
  };

  return (
    <div className="h-[calc(100vh-100px)] m-6 flex gap-5 animate-in fade-in font-sans text-gray-800">
      <div className="w-64 flex flex-col gap-3 shrink-0">
        <button
          onClick={() => setIsOcrModalOpen(true)}
          className="w-full bg-orange-500 hover:bg-orange-600 text-white rounded-2xl py-4 flex flex-col items-center justify-center gap-1 shadow-sm transition-transform active:scale-95 hover:shadow-md shrink-0"
        >
          <Camera size={28} strokeWidth={2.5} />
          <span className="font-bold text-sm">OCR 등록</span>
        </button>

        <aside className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-200 flex flex-col overflow-hidden min-h-0">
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
                className={`w-full text-left p-3 rounded-xl transition-all flex items-center justify-between shrink-0 ${selectedStudentId === student.studentId ? 'bg-orange-50 text-orange-700 font-bold border border-orange-100 shadow-sm' : 'hover:bg-gray-50 text-gray-600 border border-transparent'}`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold shadow-sm ${selectedStudentId === student.studentId ? 'bg-white text-orange-600' : 'bg-gray-100 text-gray-400'}`}
                  >
                    {student.studentNumber}
                  </div>
                  <span className="text-sm">{student.studentName}</span>
                </div>
                {getPendingCount(student.studentId) > 0 && (
                  <div className="w-4 h-4 border-2 border-orange-400 border-t-transparent rounded-full animate-spin" />
                )}
                {getCompletedCount(student.studentId) > 0 && (
                  <Check size={16} className="text-green-500" />
                )}
              </button>
            ))}
          </div>
        </aside>
      </div>

      <main className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-200 flex flex-col overflow-hidden min-w-0">
        <div className="flex border-b border-gray-200 shrink-0 px-6">
          <button
            onClick={() => {
              setActiveTab('BASIC');
              setViewingCounselingId(null);
            }}
            className={`px-6 py-4 font-bold text-sm transition-all relative flex items-center justify-center gap-2 ${activeTab === 'BASIC' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'}`}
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
            className={`px-6 py-4 font-bold text-sm transition-all relative flex items-center justify-center gap-2 ${activeTab === 'COUNSELING' ? 'text-orange-600' : 'text-gray-400 hover:text-gray-600'}`}
          >
            <MessageCircle size={16} /> 상담 일지
            {activeTab === 'COUNSELING' && (
              <div className="absolute bottom-0 left-0 w-full h-[3px] bg-orange-500 rounded-t-full" />
            )}
          </button>
        </div>

        <div className="flex-1 p-6 overflow-hidden flex flex-col min-h-0 bg-slate-50/50">
          {activeTab === 'BASIC' && (
            <div className="flex flex-col h-full gap-5">
              <section className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm flex overflow-hidden min-h-0 relative">
                <div className="w-48 bg-gray-50 border-r border-gray-100 flex flex-col items-center justify-center p-6 shrink-0">
                  <div className="w-full aspect-[3/4] bg-white rounded-md flex items-center justify-center text-gray-300 border border-gray-200 shadow-sm overflow-hidden relative">
                    {selectedStudent?.profileImageUrl ? (
                      <img
                        src={selectedStudent.profileImageUrl}
                        alt="프로필"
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
                <div className="flex-1 flex flex-col p-6 min-w-0 overflow-y-auto custom-scrollbar">
                  <div className="grid grid-cols-2 gap-x-8 gap-y-6">
                    {PROFILE_FIELDS.map((field, idx) => {
                      const value = getProfileValue(field.key);
                      const textColor =
                        field.key === 'allergy'
                          ? getAllergyColor(value)
                          : field.color || 'text-gray-800';
                      return (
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
                            className={`text-sm font-medium pl-6 ${textColor}`}
                          >
                            {value}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>

              <div className="flex-[2] flex gap-5 min-h-0">
                <section className="flex-1 bg-white rounded-xl border border-gray-200 flex flex-col shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-gray-100 flex items-center gap-2 shrink-0 bg-white">
                    <BookOpen size={16} className="text-orange-500" />
                    <h3 className="font-bold text-gray-800 text-sm">
                      하루 일기
                    </h3>
                  </div>
                  <div className="flex-1 p-5 bg-gray-50/30 flex flex-col min-h-0">
                    {selectedStudentId &&
                      getStatusesByStudent(selectedStudentId).length > 0 && (
                        <div className="mb-3 shrink-0 space-y-2">
                          {getStatusesByStudent(selectedStudentId).map(
                            (ocrStatus) => (
                              <div key={ocrStatus.id}>
                                {ocrStatus.status === 'completed' && (
                                  <button
                                    onClick={() =>
                                      setViewingOcrId(ocrStatus.id)
                                    }
                                    className={`w-full border rounded-lg p-3 flex items-center gap-3 transition-colors ${ocrStatus.result?.needsReview ? 'bg-red-50 border-red-300 hover:bg-red-100' : 'bg-green-50 border-green-200 hover:bg-green-100'}`}
                                  >
                                    {ocrStatus.result?.needsReview ? (
                                      <AlertCircle
                                        size={18}
                                        className="text-red-600"
                                      />
                                    ) : (
                                      <Check
                                        size={18}
                                        className="text-green-600"
                                      />
                                    )}
                                    <span
                                      className={`text-sm font-medium ${ocrStatus.result?.needsReview ? 'text-red-700 font-bold' : 'text-green-700'}`}
                                    >
                                      {ocrStatus.result?.needsReview
                                        ? 'OCR 분석 완료 (내용 확인 필요)'
                                        : 'OCR 분석 완료'}
                                    </span>
                                  </button>
                                )}
                              </div>
                            ),
                          )}
                        </div>
                      )}

                    <div className="flex-1 flex flex-col gap-3 overflow-y-auto custom-scrollbar min-h-0 relative">
                      {diariesLoading ? (
                        <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
                          로딩 중...
                        </div>
                      ) : diaries.length === 0 ? (
                        <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
                          일기가 없습니다.
                        </div>
                      ) : (
                        getPaginatedData(
                          diaries,
                          diaryPage,
                          ITEMS_PER_PAGE_DIARY,
                        ).map((diary: any) => {
                          const isMoodMismatch =
                            diary.aiEmotion &&
                            diary.mood &&
                            diary.mood !== 'NONE' &&
                            diary.aiEmotion !== diary.mood;
                          return (
                            <div
                              key={diary.id}
                              className={`bg-white p-5 rounded-xl border shadow-sm flex flex-col gap-3 shrink-0 ${isMoodMismatch ? 'border-red-200 bg-red-50/30' : 'border-gray-200'}`}
                            >
                              <div className="flex justify-between items-center relative">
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
                                    {diary.date} <ChevronDown size={12} />
                                  </button>
                                  {isDatePickerOpen && (
                                    <div className="absolute top-full left-0 mt-2 z-[100]">
                                      <MiniCalendar
                                        diaries={diaries}
                                        currentDateStr={diary.date}
                                        onSelectDate={handleDateSelect}
                                        onClose={() =>
                                          setIsDatePickerOpen(false)
                                        }
                                      />
                                    </div>
                                  )}
                                </div>
                                <div className="flex items-center gap-2">
                                  {isMoodMismatch && (
                                    <span className="flex items-center gap-1 text-[10px] font-bold text-red-600 bg-red-100 px-2 py-1 rounded-full animate-pulse">
                                      <AlertTriangle size={10} /> 감정 불일치
                                    </span>
                                  )}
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
                              </div>
                              <div className="text-gray-800 text-sm leading-relaxed whitespace-pre-wrap min-h-[2.5rem]">
                                {diary.content}
                              </div>
                              {diary.aiAnalysis && (
                                <AiAnalysisBlock
                                  emotion={diary.aiEmotion}
                                  analysis={diary.aiAnalysis}
                                />
                              )}
                            </div>
                          );
                        })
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

                <section className="flex-1 bg-white rounded-xl border border-gray-200 flex flex-col shadow-sm overflow-hidden">
                  <div className="px-5 py-4 border-b border-gray-100 flex justify-between items-center shrink-0">
                    <h3 className="font-bold text-gray-800 flex items-center gap-2 text-sm">
                      <Eye size={16} className="text-orange-500" /> 관찰 일지
                    </h3>
                    <Button
                      size="sm"
                      className="h-7 text-xs px-3"
                      onClick={() => {
                        setSelectedObsForEdit(null);
                        setIsObsModalOpen(true);
                      }}
                    >
                      <Edit3 size={12} className="mr-1.5" /> 기록 추가
                    </Button>
                  </div>
                  <div className="flex-1 p-5 bg-gray-50/30 flex flex-col min-h-0">
                    <div className="flex-1 flex flex-col gap-3 overflow-hidden">
                      {observationsLoading ? (
                        <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
                          로딩 중...
                        </div>
                      ) : observations.length === 0 ? (
                        <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
                          기록이 없습니다.
                        </div>
                      ) : (
                        getPaginatedData(
                          observations,
                          obsPage,
                          ITEMS_PER_PAGE_OBS,
                        ).map((obs: any) => (
                          <div
                            key={obs.id}
                            className="bg-white p-4 rounded-xl border border-gray-100 shadow-sm hover:border-orange-200 transition-colors shrink-0 group relative"
                          >
                            <div className="flex justify-between mb-2">
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold text-gray-400">
                                  {obs.date}
                                </span>
                              </div>
                              <span
                                className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${OBS_CATEGORY_STYLES[obs.category] || 'bg-gray-100 text-gray-600 border-gray-200'}`}
                              >
                                {obs.category}
                              </span>
                            </div>
                            <p className="text-sm text-gray-700 line-clamp-2 leading-relaxed mb-1">
                              {obs.content}
                            </p>

                            <div className="flex justify-end gap-2 mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => setViewingObsDetail(obs)}
                                className="text-[10px] bg-gray-100 text-gray-600 px-2 py-1 rounded hover:bg-gray-200 flex items-center gap-1"
                              >
                                <MoreHorizontal size={10} /> 자세히
                              </button>
                              <button
                                onClick={() => {
                                  setSelectedObsForEdit(obs);
                                  setIsObsModalOpen(true);
                                }}
                                className="text-[10px] bg-orange-50 text-orange-600 px-2 py-1 rounded hover:bg-orange-100 flex items-center gap-1"
                              >
                                <Edit3 size={10} /> 수정
                              </button>
                            </div>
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
                  </h2>
                  <button
                    onClick={() =>
                      selectedStudentId && fetchMeetings(selectedStudentId)
                    }
                    className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50"
                  >
                    <RefreshCw
                      size={14}
                      className={meetingsLoading ? 'animate-spin' : ''}
                    />
                  </button>
                </div>
                <div className="flex-1 flex flex-col gap-3 overflow-y-auto custom-scrollbar">
                  {meetings.length === 0 ? (
                    <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
                      기록이 없습니다.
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
                        className="w-full text-left bg-white rounded-xl border border-gray-200 shadow-sm p-4 hover:border-orange-300 transition-all"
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
                          </div>
                          {couns.status === 'COMPLETED' ? (
                            <span className="text-[10px] font-bold text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-100">
                              분석 완료
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full border border-orange-100">
                              분석 중
                            </span>
                          )}
                        </div>
                        {couns.category && (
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
        onClose={() => {
          setIsObsModalOpen(false);
          setSelectedObsForEdit(null);
        }}
        studentId={selectedStudentId}
        initialData={selectedObsForEdit}
        onSaved={() => {
          if (selectedStudentId) fetchObservations(selectedStudentId);
        }}
      />

      <ObservationDetailModal
        isOpen={!!viewingObsDetail}
        onClose={() => setViewingObsDetail(null)}
        data={viewingObsDetail}
      />
    </div>
  );
}

function AiAnalysisBlock({
  emotion,
  analysis,
}: {
  emotion: string;
  analysis: string;
}) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="border border-purple-100 rounded-xl overflow-hidden shrink-0 bg-purple-50/50">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-3 pb-2 hover:bg-purple-100/50 transition-colors"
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
      {isOpen && (
        <div className="px-3 pb-3 pt-0 animate-in slide-in-from-top-1 duration-200">
          <div className="p-3 bg-white/60 rounded-lg text-sm text-purple-900 leading-relaxed border border-purple-100/50 whitespace-pre-wrap">
            {analysis}
          </div>
        </div>
      )}
    </div>
  );
}

function ObservationDetailModal({
  isOpen,
  onClose,
  data,
}: {
  isOpen: boolean;
  onClose: () => void;
  data: any;
}) {
  if (!isOpen || !data) return null;
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="관찰 일지 상세">
      <div className="py-2 space-y-4">
        <div className="flex justify-between items-center border-b border-gray-100 pb-2">
          <div className="flex items-center gap-2">
            <span
              className={`text-xs font-bold px-2 py-1 rounded-full border ${OBS_CATEGORY_STYLES[data.category]}`}
            >
              {data.category}
            </span>
            <span className="text-xs text-gray-500">{data.date}</span>
          </div>
        </div>
        <div className="bg-gray-50 p-4 rounded-xl text-sm leading-relaxed text-gray-800 whitespace-pre-wrap min-h-[150px]">
          {data.content}
        </div>
        <div className="flex justify-end">
          <Button variant="ghost" onClick={onClose}>
            닫기
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function ObservationWriteModal({
  isOpen,
  onClose,
  studentId,
  onSaved,
  initialData,
}: {
  isOpen: boolean;
  onClose: () => void;
  studentId: number | null;
  onSaved?: () => void;
  initialData?: any;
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

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setSelectedCategory(initialData.category);
        setContent(initialData.content);
        setObservationDate(initialData.date);
      } else {
        setSelectedCategory('교우관계');
        setContent('');
        setObservationDate(new Date().toISOString().split('T')[0]);
      }
      setError(null);
    }
  }, [isOpen, initialData]);

  const handleSave = async () => {
    if (!studentId) {
      setError('학생을 선택해주세요.');
      return;
    }
    if (!content.trim()) {
      setError('내용을 입력해주세요.');
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      const { createObservationLog, updateObservationLog, CATEGORY_TO_ENUM } =
        await import('@/api/obsLogApi');
      const categoryEnum = CATEGORY_TO_ENUM[selectedCategory] || 'NONE';
      const payload = {
        content: content.trim(),
        observationDate,
        category: categoryEnum,
      };

      if (initialData) {
        await updateObservationLog(studentId, initialData.id, payload);
      } else {
        await createObservationLog(studentId, payload);
      }

      onSaved?.();
      onClose();
    } catch (err: any) {
      console.error(err);
      setError('저장 중 오류 발생');
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;
  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? '관찰 기록 수정' : '관찰 기록 작성'}
    >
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
                className={`px-3 py-1.5 rounded-lg border text-xs transition-colors ${selectedCategory === cat ? 'bg-orange-50 border-orange-200 text-orange-600 font-bold' : 'border-gray-200 text-gray-600 hover:bg-orange-50 hover:border-orange-200 hover:text-orange-600'}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 mb-1.5">
            날짜
          </label>
          <input
            type="date"
            value={observationDate}
            onChange={(e) => setObservationDate(e.target.value)}
            className="p-2 border border-gray-200 rounded-lg text-sm w-full"
          />
        </div>
        <div>
          <label className="block text-xs font-bold text-gray-600 mb-1.5">
            관찰 내용
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full h-32 p-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-orange-500 resize-none"
            placeholder="내용을 입력하세요."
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
    if (droppedFile?.type.startsWith('image/')) {
      setFile(droppedFile);
      setPreview(URL.createObjectURL(droppedFile));
    }
  };
  const clearFile = () => {
    setFile(null);
    setPreview('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };
  const handleUpload = () => {
    if (file && studentId) {
      onStartUpload(file);
      clearFile();
    }
  };

  if (!isOpen) return null;
  return (
    <Modal
      isOpen={isOpen}
      onClose={() => {
        clearFile();
        onClose();
      }}
      title="활동지 OCR 업로드"
      size="lg"
    >
      <div className="space-y-6 text-center py-2">
        {!studentId && (
          <div className="bg-yellow-50 text-yellow-700 p-3 rounded-lg text-sm flex items-center justify-center gap-2">
            <AlertCircle size={16} /> 학생을 선택해주세요.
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
                className="absolute -top-3 -right-3 bg-red-500 text-white p-1.5 rounded-full shadow-md hover:bg-red-600"
              >
                <X size={14} />
              </button>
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
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:bg-orange-50 group-hover:text-orange-500">
                <Upload
                  size={28}
                  className="text-gray-400 group-hover:text-orange-500"
                />
              </div>
              <h3 className="text-sm font-bold text-gray-700">
                이미지 파일을 드래그하거나 클릭하세요
              </h3>
            </>
          )}
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <Button variant="ghost" onClick={onClose}>
            취소
          </Button>
          <Button onClick={handleUpload} disabled={!file || !studentId}>
            {file ? '업로드 및 분석' : '이미지 선택 필요'}
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function OcrResultModal({
  isOpen,
  onClose,
  result,
  onDiarySaved,
}: {
  isOpen: boolean;
  onClose: () => void;
  result: any;
  onDiarySaved?: () => void;
}) {
  const [editedContent, setEditedContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  useEffect(() => {
    if (result) setEditedContent(result.draftContent);
  }, [result]);
  const handleSave = async () => {
    if (!result) return;
    setIsSaving(true);
    try {
      const { saveDiaryFromDraft } = await import('@/api/diaryApi');
      await saveDiaryFromDraft(result.draftId, editedContent);
      toast.success('저장 완료!');
      onDiarySaved?.();
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen || !result) return null;
  return (
    <Modal isOpen={isOpen} onClose={onClose} title="OCR 분석 결과" size="lg">
      <div className="space-y-4 py-2">
        <div className="flex items-center justify-between bg-gray-50 rounded-lg p-3">
          <div className="flex gap-4 text-sm">
            <span>
              신뢰도:{' '}
              <span className="font-bold text-green-600">
                {Math.round(result.llmConfidence * 100)}%
              </span>
            </span>
            <span>
              감정: <span className="font-bold">{result.sentiment}</span>
            </span>
          </div>
          {result.needsReview && (
            <div className="flex items-center gap-1 text-red-500 text-xs font-bold">
              <AlertCircle size={14} /> 확인 필요
            </div>
          )}
        </div>
        <div className="flex gap-4">
          {result.imageViewUrl && (
            <div className="w-1/2">
              <img
                src={result.imageViewUrl}
                className="max-w-full rounded-lg border"
                alt="원본"
              />
            </div>
          )}
          <div className="w-full">
            <textarea
              value={editedContent}
              onChange={(e) => setEditedContent(e.target.value)}
              className="w-full h-48 p-3 border rounded-lg text-sm resize-none"
            />
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <Button onClick={handleSave} disabled={isSaving}>
            저장
          </Button>
        </div>
      </div>
    </Modal>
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

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-3 w-64">
      <div className="flex items-center justify-between mb-2">
        <button
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
          className="p-1 hover:bg-gray-100 rounded"
        >
          <ChevronLeft size={16} />
        </button>
        <span className="text-sm font-bold">
          {format(currentMonth, 'yyyy년 M월')}
        </span>
        <button
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
          className="p-1 hover:bg-gray-100 rounded"
        >
          <ChevronRight size={16} />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-xs mb-1">
        {['일', '월', '화', '수', '목', '금', '토'].map((d) => (
          <div key={d} className="text-gray-400 font-bold">
            {d}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-sm">
        {Array.from({ length: getDay(startOfMonth(currentMonth)) }).map(
          (_, i) => (
            <div key={`empty-${i}`} />
          ),
        )}
        {days.map((day) => {
          const dateStr = format(day, 'yyyy-MM-dd');
          const isAvailable = availableDateSet.has(dateStr);
          const isSelected = isSameDay(day, currentDate);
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
              className={`h-8 w-8 flex items-center justify-center rounded-full transition-colors ${isSelected ? 'bg-orange-500 text-white font-bold' : ''} ${!isSelected && isAvailable ? 'hover:bg-orange-100 text-gray-800 font-bold cursor-pointer' : ''} ${!isAvailable && !isSelected ? 'text-gray-300 cursor-default' : ''}`}
            >
              {format(day, 'd')}
            </button>
          );
        })}
      </div>
    </div>
  );
}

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

  const [expandedSections, setExpandedSections] = useState<
    Record<string, boolean>
  >({
    memo: false,
  });

  const [draftContent, setDraftContent] = useState('');
  const [savedLog, setSavedLog] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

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

  const toggleSection = (section: string) => {
    setExpandedSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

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

  const handleSave = async () => {
    if (!draftContent.trim()) return;
    setIsSaving(true);
    setSaveMessage(null);
    try {
      const { createMeetingLog, updateMeetingLog } =
        await import('@/api/diaryApi');

      const fontLink = document.createElement('link');
      fontLink.href =
        'https://fonts.googleapis.com/css2?family=Nanum+Gothic:wght@400;700&display=swap';
      fontLink.rel = 'stylesheet';
      document.head.appendChild(fontLink);

      if (savedLog) {
        await updateMeetingLog(viewingCounselingId, draftContent);
      } else {
        await createMeetingLog(viewingCounselingId, draftContent);
      }

      const studentName = selectedStudent?.studentName || '학생';
      const dateStr =
        currentMeeting?.date?.replace(/\./g, '') ||
        new Date().toISOString().split('T')[0].replace(/-/g, '');
      const fileName = `상담일지_${studentName}_${dateStr}.pdf`;

      const tempContainer = document.createElement('div');
      tempContainer.style.width = '595px';
      tempContainer.style.padding = '40px';
      tempContainer.style.boxSizing = 'border-box';
      tempContainer.style.position = 'absolute';
      tempContainer.style.left = '-9999px';
      tempContainer.innerHTML = `
  <div style="width:100%;font-family:'Nanum Gothic',sans-serif;color:#111827;line-height:1.8;">
    <div style="text-align:center;margin-bottom:28px;">
      <h1 style="font-size:24px;font-weight:700;letter-spacing:2px;margin:0 0 10px 0;">상담일지</h1>
      <div style="height:2px;background:#f59e0b;width:100%;"></div>
    </div>
    <div style="background:#f9fafb;padding:16px 18px;font-size:13px;margin-bottom:24px;">
      <table style="width:100%;border-collapse:collapse;">
        <tr><td style="width:70px;font-weight:600;vertical-align:top;">학생명</td><td>${studentName}</td></tr>
        <tr><td style="font-weight:600;vertical-align:top;">상담일</td><td>${currentMeeting?.date || new Date().toLocaleDateString('ko-KR')}</td></tr>
        <tr><td style="font-weight:600;vertical-align:top;">상담자</td><td>담임교사</td></tr>
      </table>
    </div>
    <div style="font-size:15px;font-weight:700;margin:28px 0 8px 0;">상담 내용</div>
    <div style="height:1.5px;background:#fb923c;margin-bottom:12px;"></div>
    <div style="background:#f9fafb;padding:20px;font-size:13px;white-space:pre-wrap;word-break:keep-all;min-height:320px;">
      ${(draftContent || '').replace(/\n/g, '<br/>')}
    </div>
    <div style="margin-top:40px;text-align:right;font-size:13px;line-height:1.8;">
      ${currentMeeting?.date || new Date().toLocaleDateString('ko-KR')}
    </div>
  </div>`;

      document.body.appendChild(tempContainer);
      await document.fonts.ready;

      const canvas = await html2canvas(tempContainer, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#ffffff',
      });
      document.body.removeChild(tempContainer);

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
      const ratio = Math.min(
        pdfWidth / (imgWidth / 2),
        pdfHeight / (imgHeight / 2),
      );
      const imgX = (pdfWidth - (imgWidth / 2) * ratio) / 2;
      const scaledHeight = (imgHeight / 2) * ratio;

      if (scaledHeight <= pdfHeight) {
        pdf.addImage(
          imgData,
          'PNG',
          imgX,
          0,
          (imgWidth / 2) * ratio,
          scaledHeight,
        );
      } else {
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
            if (sourceY > 0) pdf.addPage();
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

  const handleCopy = () => {
    if (!draftContent.trim()) return;
    navigator.clipboard.writeText(draftContent);
    setSaveMessage('클립보드에 복사되었습니다!');
    setTimeout(() => setSaveMessage(null), 2000);
  };

  return (
    <div className="flex flex-col h-full gap-4 animate-in fade-in">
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

      <div className="flex-1 flex gap-4 min-h-0">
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
                {utterances.map((utt: any) => (
                  <div
                    key={utt.id}
                    className={`flex ${utt.speakerRole === 'TEACHER' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${
                        utt.speakerRole === 'TEACHER'
                          ? 'bg-orange-500 text-white rounded-tr-sm'
                          : 'bg-white border border-gray-200 text-gray-800 rounded-tl-sm'
                      }`}
                    >
                      <div
                        className={`text-[10px] font-bold mb-1 ${
                          utt.speakerRole === 'TEACHER'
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

        <div className="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-gray-100 shrink-0">
            <h3 className="font-bold text-gray-800 text-sm flex items-center gap-2">
              <Star size={14} className="text-purple-500" />
              AI 분석 & 상담일지
            </h3>
          </div>
          <div className="flex-1 p-3 overflow-y-auto space-y-3">
            {currentMeeting?.status === 'COMPLETED' ? (
              <>
                {currentMeeting?.categories?.map(
                  (cat: CategorySummary, index: number) => (
                    <div
                      key={index}
                      className="border border-purple-200 rounded-lg overflow-hidden"
                    >
                      <button
                        onClick={() => toggleSection(`cat-${index}`)}
                        className="w-full px-3 py-2 bg-purple-50 flex items-center justify-between hover:bg-purple-100 transition-colors"
                      >
                        <span className="font-bold text-purple-800 text-sm">
                          {cat.category}
                        </span>
                        {expandedSections[`cat-${index}`] ? (
                          <ChevronUp size={16} className="text-purple-500" />
                        ) : (
                          <ChevronDown size={16} className="text-purple-500" />
                        )}
                      </button>
                      {expandedSections[`cat-${index}`] && (
                        <div className="px-3 py-2 bg-white border-t border-purple-100">
                          <p className="text-sm text-purple-900 leading-relaxed whitespace-pre-wrap">
                            {cat.summary}
                          </p>
                        </div>
                      )}
                    </div>
                  ),
                )}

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

                <div className="border-t border-gray-200 my-2" />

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

                  {saveMessage && (
                    <div
                      className={`text-xs text-center py-1 rounded ${saveMessage.includes('실패') ? 'text-red-600 bg-red-50' : 'text-green-600 bg-green-50'}`}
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
