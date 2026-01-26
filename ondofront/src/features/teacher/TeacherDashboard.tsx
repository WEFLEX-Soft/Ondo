import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '@/api/apiClient'; // API 클라이언트
import { Button } from '@/components/ui/Button';
import {
  Smile,
  Meh,
  Frown,
  Calendar,
  ChevronRight,
  PenLine,
  MessageCircle,
  X,
  Check,
  User,
  Folder,
  Tag,
  ChevronDown,
  Loader,
  ServerCrash,
} from 'lucide-react';

// --- API 응답 타입 정의 ---
interface Classroom {
  classroomId: number;
  school: string;
  grade: number;
  classNum: number;
  teacherName: string;
}

interface Student {
  studentId: number;
  studentName: string;
  // 필요한 다른 학생 정보 필드 추가 가능
}

interface TeacherHomeData {
  // 예시: 백엔드에서 내려주는 데이터 구조에 맞춰야 함
  classTemperature: number;
  students: Student[];
  schedule: any[]; // 일정 타입 정의 필요
  moods: any; // 기분 상태 타입 정의 필요
}

export default function TeacherDashboard() {
  const navigate = useNavigate();

  // --- 상태 관리 ---
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dashboardData, setDashboardData] = useState<TeacherHomeData | null>(
    null,
  );
  const [classroom, setClassroom] = useState<Classroom | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // --- 빠른 기록 모달 관련 상태 ---
  const [isQuickRecordOpen, setIsQuickRecordOpen] = useState(false);
  const [recordContent, setRecordContent] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState('교우관계');
  const [selectedTag, setSelectedTag] = useState('긍정');

  const CATEGORIES = ['교우관계', '학습태도', '생활습관', '건강/신체'];
  const TAGS = ['긍정', '성장', '지도', '재능'];

  // --- 데이터 패칭 ---
  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        // 1. 반 정보 조회
        const classResponse = await apiClient.get('/api/v1/classrooms');
        const classrooms = classResponse.data?.data?.classrooms || [];
        if (classrooms.length > 0) {
          const mainClass = classrooms[0];
          setClassroom(mainClass);

          // 2. 반 ID로 대시보드 데이터 조회 (새로운 API 명세에 맞춰 /students로 변경)
          // TODO: 최종 백엔드 API가 확정되면 /home 또는 다른 경로로 수정해야 할 수 있음
          const dashboardResponse = await apiClient.get<Student[]>(
            `/api/v1/teacher/${mainClass.classroomId}/students`,
          );

          // 임시로 대시보드 데이터 구조를 만듦
          setDashboardData({
            students: dashboardResponse.data,
            classTemperature: 36.5, // TODO: API에서 받아와야 함
            schedule: [], // TODO: API에서 받아와야 함
            moods: {}, // TODO: API에서 받아와야 함
          });

          // 학생 목록이 있으면 첫 번째 학생을 빠른 기록 모달의 기본값으로 설정
          if (dashboardResponse.data.length > 0) {
            setSelectedStudent(dashboardResponse.data[0].studentId.toString());
          }
        } else {
          throw new Error('소속된 반이 없습니다.');
        }
      } catch (err) {
        console.error('데이터 로딩 실패:', err);
        setError('대시보드 데이터를 불러오는 데 실패했습니다.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  // 실시간 시계
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatDate = (date: Date) => {
    return date.toLocaleString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      weekday: 'short',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleSaveRecord = () => {
    /* ... */
  };

  const getTempTheme = (temp: number) => {
    if (temp >= 36.5)
      return {
        bg: 'bg-gradient-to-br from-primary-500 to-orange-400',
        icon: Smile,
        status: '따뜻해요',
        desc: '긍정적인 상호작용이 기대됩니다.',
        shadow: 'shadow-primary-500/30',
      };
    if (temp >= 35.0)
      return {
        bg: 'bg-gradient-to-br from-emerald-400 to-teal-500',
        icon: Meh,
        status: '적당해요',
        desc: '수업 집중도가 좋을 것 같아요.',
        shadow: 'shadow-emerald-500/30',
      };
    return {
      bg: 'bg-gradient-to-br from-blue-400 to-indigo-500',
      icon: Frown,
      status: '차가워요',
      desc: '따뜻한 말 한마디가 필요해요.',
      shadow: 'shadow-blue-500/30',
    };
  };

  // --- 렌더링 로직 ---
  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center gap-2">
        <Loader className="animate-spin" /> 로딩 중...
      </div>
    );
  }

  if (error || !dashboardData) {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-2 text-red-500">
        <ServerCrash /> {error || '데이터를 표시할 수 없습니다.'}
      </div>
    );
  }

  const theme = getTempTheme(dashboardData.classTemperature);
  const TempIcon = theme.icon;

  return (
    <div className="relative space-y-6">
      {/* 빠른 기록 모달 */}
      {isQuickRecordOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="bg-white w-full max-w-xl p-6 rounded-3xl shadow-2xl">
            <div className="flex justify-between items-center mb-5 border-b pb-3">
              <h3 className="text-xl font-bold">빠른 관찰 기록</h3>
              <button onClick={() => setIsQuickRecordOpen(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="relative w-36 shrink-0">
                  <select
                    value={selectedStudent}
                    onChange={(e) => setSelectedStudent(e.target.value)}
                    className="w-full pl-9 pr-8 py-2.5 bg-gray-50 border rounded-xl"
                  >
                    {dashboardData.students.map((student) => (
                      <option key={student.studentId} value={student.studentId}>
                        {student.studentName}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex-1 flex gap-2 overflow-x-auto">
                  {CATEGORIES.map((cat) => (
                    <button key={cat} onClick={() => setSelectedCategory(cat)}>
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2">
                {TAGS.map((tag) => (
                  <button key={tag} onClick={() => setSelectedTag(tag)}>
                    #{tag}
                  </button>
                ))}
              </div>
              <textarea
                value={recordContent}
                onChange={(e) => setRecordContent(e.target.value)}
                className="w-full h-40 p-5 bg-gray-50 border rounded-2xl"
                placeholder="학생의 특이사항이나 관찰 내용을 메모하세요..."
              ></textarea>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setIsQuickRecordOpen(false)}>취소</button>
              <button onClick={handleSaveRecord}>기록 저장</button>
            </div>
          </div>
        </div>
      )}

      {/* 상단 인사말 */}
      <div className="flex justify-between items-end px-1">
        <div>
          <h1 className="text-2xl font-bold">
            안녕하세요, {classroom?.teacherName || ''} 선생님!
          </h1>
          <p className="text-gray-500 mt-1">
            오늘도 아이들과 따뜻한 하루 보내세요.
          </p>
        </div>
        <div className="text-sm font-medium text-gray-500 bg-white px-4 py-2 rounded-full shadow-sm border">
          🕒 {formatDate(currentTime)}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* 동적 온도 위젯 */}
        <div
          className={`md:col-span-8 ${theme.bg} rounded-3xl p-8 text-white shadow-xl ${theme.shadow}`}
        >
          <h3 className="text-lg font-semibold">오늘의 우리 반 온도</h3>
          <div className="mt-4 flex items-end gap-3">
            <span className="text-6xl font-bold">
              {dashboardData.classTemperature}°C
            </span>
            <span className="mb-2 text-lg">{theme.status}</span>
          </div>
          <p className="mt-6 text-sm max-w-md">{theme.desc}</p>
        </div>

        {/* 빠른 기록 & 상담 */}
        <div className="md:col-span-4 bg-white rounded-3xl p-6 shadow-sm border flex flex-col">
          <h3 className="text-lg font-bold mb-4">빠른 업무</h3>
          <div className="flex-1 grid grid-cols-2 gap-3">
            <button onClick={() => setIsQuickRecordOpen(true)}>
              관찰 기록
            </button>
            <button onClick={() => navigate('/teacher/counseling')}>
              상담 관리
            </button>
          </div>
        </div>

        {/* 학생 목록이 비어있을 경우 */}
        {dashboardData.students.length === 0 ? (
          <div className="md:col-span-12 text-center py-10 bg-white rounded-3xl shadow-sm border">
            <User size={40} className="mx-auto text-gray-300 mb-2" />
            <h3 className="font-bold text-lg">등록된 학생이 없습니다</h3>
            <p className="text-sm text-gray-500">
              학생을 등록하고 온도 관리를 시작하세요.
            </p>
          </div>
        ) : (
          <>
            {/* 일정 영역 (데이터가 있을 때) */}
            <div className="md:col-span-8 bg-white rounded-3xl p-6 shadow-sm border">
              <h3 className="text-lg font-bold mb-6">오늘의 일정</h3>
              {/* 일정 데이터 렌더링 (TODO) */}
            </div>

            {/* 기분 상태 (데이터가 있을 때) */}
            <div className="md:col-span-4 bg-white rounded-3xl p-5 shadow-sm border flex flex-col">
              <h3 className="text-base font-bold mb-4">아이들 기분 상태</h3>
              {/* 기분 데이터 렌더링 (TODO) */}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
