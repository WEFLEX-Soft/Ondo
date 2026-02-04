import { useState, useEffect } from 'react';
import {
  Send,
  Smile,
  Meh,
  Frown,
  Loader,
  ServerCrash,
  Star,
  Cloud,
  Sun,
  Book,
  Utensils,
  Users,
  Footprints,
  ChevronLeft,
  HelpCircle,
  PenSquare,
  Rocket,
  Sparkles,
  Bird,
  CheckCircle,
  MessageCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { apiClient } from '@/api/apiClient';
import { useAuthStore } from '@/stores/authStore';
import { useUiStore } from '@/stores/uiStore';

// --- 타입 정의 ---
interface StudentDashboardInfo {
  classroomId: number;
  teacherId: number;
  teacherUsername: string;
  classroomName: string;
  year: number;
  description: string;
  studentName: string;
  studentNumber: number;
  gender: string; // "MALE" | "FEMALE"
}

type DiaryMood = 'good' | 'neutral' | 'bad';
type DiaryStep =
  | 'mood'
  | 'choice'
  | 'guided_q1'
  | 'guided_q2_choices'
  | 'guided_q3_freetext'
  | 'freeform';

const moodMapping = {
  good: 'HAPPY',
  neutral: 'NORMAL',
  bad: 'SAD',
};

// --- 컴포넌트 ---
export default function StudentDashboard() {
  const { currentClassId, setCurrentClassId } = useAuthStore();
  const [studentInfo, setStudentInfo] = useState<StudentDashboardInfo | null>(
    null,
  );
  const [isPageLoading, setIsPageLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [submissionStatus, setSubmissionStatus] = useState<
    'idle' | 'submitting' | 'success'
  >('idle');

  // 일기 작성 총괄 상태
  const [diaryStep, setDiaryStep] = useState<DiaryStep>('mood');
  const [diaryData, setDiaryData] = useState<{
    mood: DiaryMood | '';
    q1_text: string; // 공부, 친구
    q1_topic: string; // 공부1, 친구3 (감정 + 주제 선택지)
    q2_choice: string; // "잘 된 것 같아", "즐거웠어" 등
    q3_detail: string; // 최종 주관식 내용
    content: string; // 자유 작성용
  }>({
    mood: '',
    q1_text: '',
    q1_topic: '',
    q2_choice: '',
    q3_detail: '',
    content: '',
  });

  const { setPageBgClass } = useUiStore();

  // --- UI 배경색 관리 ---
  const moodStyles = {
    good: 'bg-green-50',
    neutral: 'bg-yellow-50',
    bad: 'bg-blue-50',
  };
  const pageBgColor = diaryData.mood
    ? moodStyles[diaryData.mood]
    : 'bg-gray-50';

  useEffect(() => {
    setPageBgClass(pageBgColor);
    // 컴포넌트가 언마운트될 때 기본 배경색으로 되돌립니다.
    return () => {
      setPageBgClass('bg-gray-50');
    };
  }, [pageBgColor, setPageBgClass]);

  // --- 데이터 로딩 ---
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await apiClient.get('/dashboard/student');
        const data = response.data.data;
        setStudentInfo(data);
        setCurrentClassId(data.classroomId); // 응답에서 받은 classroomId를 스토어에 저장
      } catch (err) {
        console.error('학생 대시보드 정보 조회 실패:', err);
        setError('학생 정보를 불러오는 중 오류가 발생했습니다.');
      } finally {
        setIsPageLoading(false);
      }
    };
    fetchDashboardData();
  }, [setCurrentClassId]); // setCurrentClassId를 의존성 배열에 추가

  // --- 핸들러 ---
  const handleReset = () => {
    setDiaryData({
      mood: '',
      q1_text: '',
      q1_topic: '',
      q2_choice: '',
      q3_detail: '',
      content: '',
    });
    setDiaryStep('mood');
    setSubmissionStatus('idle');
  };

  const handleBack = (mood: DiaryMood | '') => {
    if (diaryStep === 'choice') {
      handleReset();
    } else if (diaryStep === 'guided_q1' || diaryStep === 'freeform') {
      setDiaryStep('choice');
    } else if (diaryStep === 'guided_q2_choices') {
      setDiaryStep('guided_q1');
    } else if (diaryStep === 'guided_q3_freetext') {
      if (mood === 'neutral') {
        setDiaryStep('mood');
      } else {
        setDiaryStep('guided_q2_choices');
      }
    }
  };

  const handleSubmit = async () => {
    if (submissionStatus === 'submitting') return;

    let payload = {};
    const writtenDate = new Date().toISOString().split('T')[0];

    if (!currentClassId) {
      alert('반 정보가 없어 일기를 제출할 수 없습니다. 다시 로그인해주세요.');
      return;
    }

    if (diaryStep === 'freeform') {
      if (!diaryData.content) {
        alert('일기 내용을 입력해주세요!');
        return;
      }
      payload = {
        mood: moodMapping[diaryData.mood as DiaryMood],
        content: diaryData.content,
        writtenDate,
      };
    } else {
      if (!diaryData.q1_topic || !diaryData.q2_choice) {
        console.log(diaryData);
        alert('모든 질문에 답해주세요!');
        return;
      }
      let fullContent = `[주제: ${diaryData.q1_text}] [세부 감정: ${diaryData.q2_choice}]`;
      if (diaryData.q3_detail.trim()) {
        fullContent += ` ${diaryData.q3_detail}`;
      }

      payload = {
        mood: moodMapping[diaryData.mood as DiaryMood],
        content: fullContent,
        writtenDate,
      };
    }

    setSubmissionStatus('submitting');

    try {
      await apiClient.post(`/diaries/me/${currentClassId}`, payload);
      setSubmissionStatus('success');
      setTimeout(() => {
        handleReset();
      }, 2000);
    } catch (err) {
      console.error('일기 제출 실패:', err);
      alert('일기 제출에 실패했습니다. 다시 시도해주세요.');
      setSubmissionStatus('idle');
    }
  };

  // --- 렌더링 ---
  if (isPageLoading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <Loader className="animate-spin" />
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex h-screen items-center justify-center text-red-500">
        <ServerCrash />
        {error}
      </div>
    );
  }

  return (
    <>
      {/* 제출 및 성공 통합 오버레이 */}
      {(submissionStatus === 'submitting' ||
        submissionStatus === 'success') && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 animate-in fade-in">
          <div className="text-center text-white">
            {submissionStatus === 'submitting' && (
              <Loader className="animate-spin w-24 h-24 text-white" />
            )}
            {submissionStatus === 'success' && (
              <>
                <Star className="w-24 h-24 text-yellow-300 mx-auto" />
                <p className="text-4xl font-extrabold mt-4">참 잘했어요!</p>
              </>
            )}
          </div>
        </div>
      )}

      <div className="relative max-w-4xl mx-auto min-h-[calc(100vh-4rem)] flex flex-col justify-center items-center text-center space-y-10 animate-in fade-in-90 duration-500 p-8">
        {/* 배경 꾸미기 요소 */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <Sparkles
            size={40}
            className="absolute top-[10%] left-[5%] text-yellow-300 animate-sparkle"
          />
          <Sparkles
            size={25}
            className="absolute top-[25%] left-[30%] text-yellow-200 animate-sparkle-slow"
          />
          <Sparkles
            size={25}
            className="absolute top-[70%] left-[10%] text-orange-200 animate-sparkle"
          />
          <Cloud
            size={120}
            className="absolute top-[5%] right-[8%] text-blue-200 animate-float"
          />
          <Cloud
            size={80}
            className="absolute top-[75%] left-[12%] text-blue-100 animate-float-slow"
          />
          <Star
            size={60}
            className="absolute bottom-[8%] right-[12%] text-yellow-300 animate-wiggle"
          />
          <Rocket
            size={70}
            className="absolute bottom-[15%] left-[5%] text-red-300 -rotate-45 animate-float-fast"
          />
          <Bird
            size={50}
            className="absolute top-[20%] right-[15%] text-sky-400 animate-wiggle"
          />
          <Sun
            size={90}
            className="absolute top-[10%] left-[45%] text-orange-300 animate-spin-slow"
          />
        </div>

        {/* --- 단계별 UI --- */}
        <div className="relative z-10 w-full transition-all duration-300 transform -translate-y-[10%]">
          {/* 공통 '이전으로' 버튼 */}
          {diaryStep !== 'mood' && (
            <button
              onClick={() => handleBack(diaryData.mood)}
              className="absolute -top-16 left-0 flex items-center gap-2 text-lg text-gray-500 hover:text-gray-800 transition-colors"
            >
              <ChevronLeft size={24} /> 이전으로
            </button>
          )}

          {/* 1단계: 기분 선택 */}
          {diaryStep === 'mood' && studentInfo && (
            <MoodStep
              studentName={studentInfo.studentName}
              selectedMood={diaryData.mood}
              onSelect={(mood) => {
                setDiaryData((prev) => ({ ...prev, mood }));
                if (mood === 'neutral') {
                  setDiaryData((prev) => ({
                    ...prev,
                    mood,
                    q1_topic: '없음',
                    q2_choice: '평범했음',
                  }));
                  setDiaryStep('guided_q3_freetext');
                  return;
                }
                setDiaryStep('choice');
              }}
            />
          )}

          {/* 2단계: 방식 선택 */}
          {diaryStep === 'choice' && (
            <ChoiceStep onSelect={(choice) => setDiaryStep(choice)} />
          )}

          {/* 3단계: 질문 답변 (주제 선택) */}
          {diaryStep === 'guided_q1' && diaryData.mood && (
            <Question1Step
              mood={diaryData.mood}
              onSelect={(topic, text) => {
                setDiaryData((prev) => ({
                  ...prev,
                  q1_topic: topic,
                  q1_text: text,
                }));
                setDiaryStep('guided_q2_choices');
              }}
            />
          )}

          {/* 4단계: 질문 답변 (세부 선택지) */}
          {diaryStep === 'guided_q2_choices' && diaryData.q1_topic && (
            <Question2ChoicesStep
              topic={diaryData.q1_topic}
              text={diaryData.q1_text}
              onSelect={(choice) => {
                setDiaryData((prev) => ({ ...prev, q2_choice: choice }));
                setDiaryStep('guided_q3_freetext');
              }}
            />
          )}

          {/* 5단계: 질문 답변 (최종 주관식) */}
          {diaryStep === 'guided_q3_freetext' && (
            <Question3FreetextStep
              topic={diaryData.q1_topic}
              choice={diaryData.q2_choice}
              detail={diaryData.q3_detail}
              setDetail={(text) =>
                setDiaryData((prev) => ({ ...prev, q3_detail: text }))
              }
              onSubmit={handleSubmit}
            />
          )}

          {/* 3-B단계: 자유 작성 */}
          {diaryStep === 'freeform' && (
            <FreeformStep
              content={diaryData.content}
              setContent={(text) =>
                setDiaryData((prev) => ({ ...prev, content: text }))
              }
              onSubmit={handleSubmit}
            />
          )}
        </div>
      </div>
    </>
  );
}

// --- 각 단계별 컴포넌트 ---

const StepContainer = ({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
}) => (
  <div className="w-full space-y-10 animate-in fade-in zoom-in-95">
    <div className="space-y-4">
      <h2 className="text-4xl md:text-5xl font-bold text-gray-800">{title}</h2>
      {subtitle && <p className="text-xl text-gray-600">{subtitle}</p>}
    </div>
    {children}
  </div>
);

const MoodStep = ({
  studentName,
  selectedMood,
  onSelect,
}: {
  studentName: string;
  selectedMood: DiaryMood | '';
  onSelect: (mood: DiaryMood) => void;
}) => (
  <StepContainer
    title={`${studentName.slice(1, 3)} 안녕!`}
    subtitle={`"오늘 하루는 어땠어? ${studentName.slice(1, 3)}의 이야기를 들려줘."`}
  >
    <div className="flex justify-center gap-8 pt-4">
      {[
        { id: 'good', icon: Smile, label: '좋았어!', color: 'text-green-500' },
        {
          id: 'neutral',
          icon: Meh,
          label: '평범했어',
          color: 'text-yellow-500',
        },
        { id: 'bad', icon: Frown, label: '속상했어', color: 'text-blue-500' },
      ].map((item) => (
        <button
          key={item.id}
          onClick={() => onSelect(item.id as DiaryMood)}
          className={`w-40 h-32 flex-shrink-0 flex flex-col items-center justify-center gap-3 p-5 rounded-2xl transition-all transform hover:scale-110 duration-300 bg-white/60 backdrop-blur-sm
            ${selectedMood === item.id ? 'bg-opacity-100 border-2 border-current' : ''}`}
        >
          <item.icon size={60} className={item.color} />
          <span className="text-lg font-bold text-gray-600">{item.label}</span>
        </button>
      ))}
    </div>
  </StepContainer>
);

const ChoiceStep = ({
  onSelect,
}: {
  onSelect: (choice: 'guided_q1' | 'freeform') => void;
}) => (
  <StepContainer title="어떻게 일기를 쓸까?">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-xl mx-auto pt-4">
      <button
        onClick={() => onSelect('guided_q1')}
        className="p-10 rounded-2xl flex flex-col items-center justify-center gap-4 bg-white/60 backdrop-blur-sm transition-all transform hover:scale-105 hover:bg-white shadow-lg"
      >
        <HelpCircle size={48} className="text-primary-500" />
        <span className="text-2xl font-bold text-gray-700">
          질문에 답하며 쓰기
        </span>
      </button>
      <button
        onClick={() => onSelect('freeform')}
        className="p-10 rounded-2xl flex flex-col items-center justify-center gap-4 bg-white/60 backdrop-blur-sm transition-all transform hover:scale-105 hover:bg-white shadow-lg"
      >
        <PenSquare size={48} className="text-green-500" />
        <span className="text-2xl font-bold text-gray-700">바로 일기 쓰기</span>
      </button>
    </div>
  </StepContainer>
);

const Question1Step = ({
  mood,
  onSelect,
}: {
  mood: DiaryMood;
  onSelect: (topic: string, text: string) => void;
}) => {
  const topics = {
    good: [
      { id: '공부1', text: '공부', icon: Book },
      { id: '친구1', text: '친구', icon: Utensils },
      { id: '선생님1', text: '선생님', icon: Users },
      { id: '가족1', text: '가족', icon: Footprints },
    ],
    neutral: [
      { id: '공부2', text: '공부', icon: Book },
      { id: '친구2', text: '친구', icon: Meh },
      { id: '선생님2', text: '선생님', icon: Users },
      { id: '가족2', text: '가족', icon: Star },
    ],
    bad: [
      { id: '공부3', text: '공부', icon: Book },
      { id: '친구3', text: '친구', icon: Frown },
      { id: '선생님3', text: '선생님', icon: Users },
      { id: '가족3', text: '가족', icon: Star },
    ],
  };
  const moodPrompts = {
    good: '어떤 일이 가장 즐거웠어?',
    neutral: '어떤 일이 기억에 남아?',
    bad: '무엇 때문에 속상했어?',
  };

  return (
    <StepContainer title={moodPrompts[mood]}>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {topics[mood].map((topic) => (
          <button
            key={topic.id}
            onClick={() => onSelect(topic.id, topic.text)}
            className="p-8 rounded-2xl flex flex-col items-center justify-center gap-4 bg-white/60 backdrop-blur-sm transition-all transform hover:scale-105 hover:bg-white shadow-lg"
          >
            <topic.icon size={48} className="text-primary-500" />
            <span className="text-xl font-bold text-gray-700">
              {topic.text}
            </span>
          </button>
        ))}
      </div>
    </StepContainer>
  );
};

const Question2ChoicesStep = ({
  topic,
  text,
  onSelect,
}: {
  topic: string;
  text: string;
  onSelect: (choice: string) => void;
}) => {
  const topicChoices: Record<string, string[]> = {
    공부1: ['잘 이해됐어', '문제를\n잘 풀었어', '재미있었어', '칭찬받았어'],
    공부3: [
      '어려웠어',
      '잘 이해가\n안 됐어',
      '틀린 게\n많았어',
      '집중이\n안 됐어',
    ],

    친구1: [
      '같이 웃으면서\n놀았어',
      '내 얘기를\n들어줬어',
      '나를 도와줬어',
      '그냥 함께\n있어서 좋았어',
    ],
    친구3: [
      '다퉜어',
      '내 마음을\n몰라줬어',
      '같이 놀지\n못했어',
      '말이 오해됐어',
    ],

    선생님1: [
      '칭찬해 주셨어',
      '잘 설명해\n주셨어',
      '도와주셨어',
      '웃으면서\n말씀해 주셨어',
    ],
    선생님3: ['혼났어', '오해받은 것 같아', '내 말을 못 했어', '기분이 상했어'],

    가족1: [
      '이야기해서\n좋았어',
      '선물을 받았어',
      '함께 시간을\n보냈어',
      '마음이\n편안했어',
    ],
    가족3: ['혼났어', '서운했어', '의견이 달랐어', '맞았어'],
  };

  const currentChoices = topicChoices[topic] || topicChoices['여기 없어'];

  return (
    <StepContainer title={<>'{text}'(은)는 어땠어?</>}>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {currentChoices.map((choice) => (
          <button
            key={choice}
            onClick={() => onSelect(choice)}
            className="p-8 rounded-2xl flex flex-col items-center justify-center gap-4 bg-white/60 backdrop-blur-sm transition-all transform hover:scale-105 hover:bg-white shadow-lg text-center"
          >
            <CheckCircle size={48} className="text-green-500" />
            <span className="text-xl font-bold text-gray-700 whitespace-pre-line">
              {choice}
            </span>
          </button>
        ))}
      </div>
    </StepContainer>
  );
};

const Question3FreetextStep = ({
  topic,
  detail,
  setDetail,
  onSubmit,
}: {
  topic: string;
  choice: string;
  detail: string;
  setDetail: (text: string) => void;
  onSubmit: () => void;
}) => {
  const [isWriting, setIsWriting] = useState(false);
  const maxLength = 50; // 50자 제한 설정

  const detailPrompts: Record<string, string> = {
    공부: `어떤 공부였는지 더 이야기해줄래?`,
    친구: `어떤 친구와 무슨 일이 있었어?`,
    놀이: `무엇을 하고 놀았는지 알려줄래?`,
    컨디션: `오늘 컨디션과 관련해서 어떤 일들이 있었어?`,
    급식: `어떤 메뉴가 특히 기억에 남아?`,
    실수: `괜찮아. 어떤 실수였어?`,
    '여기 없어': `어떤 일이었는지 더 자세히 이야기해줄래?`,
    default: `더 자세한 이야기를 들려줘.`,
  };

  // 글자 수 제한 핸들러 함수 추가
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    if (text.length <= maxLength) {
      setDetail(text);
    }
  };

  return (
    <StepContainer title={detailPrompts[topic] || detailPrompts['default']}>
      {!isWriting ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-xl mx-auto pt-4">
          <button
            onClick={() => setIsWriting(true)}
            className="p-10 rounded-2xl flex flex-col items-center justify-center gap-4 bg-white/60 backdrop-blur-sm transition-all transform hover:scale-105 hover:bg-white shadow-lg"
          >
            <Smile size={48} className="text-green-500" />
            <span className="text-2xl font-bold text-gray-700">좋아!</span>
          </button>
          <button
            onClick={onSubmit}
            className="p-10 rounded-2xl flex flex-col items-center justify-center gap-4 bg-white/60 backdrop-blur-sm transition-all transform hover:scale-105 hover:bg-white shadow-lg"
          >
            <MessageCircle size={48} className="text-blue-500" />
            <span className="text-2xl font-bold text-gray-700">
              다음에 말할래
            </span>
          </button>
        </div>
      ) : (
        <div className="w-full relative bg-white rounded-3xl shadow-xl border border-gray-100 p-2 flex flex-col animate-in fade-in">
          {/* 텍스트 영역과 버튼을 감싸는 컨테이너 */}
          <div className="flex items-end w-full">
            <textarea
              value={detail}
              onChange={handleChange}
              placeholder={`여기에 적어줘... (${maxLength}자 이내)`}
              className="flex-1 bg-transparent focus:ring-0 resize-none text-xl p-4 min-h-[140px] outline-none"
            />
            <Button
              onClick={onSubmit}
              disabled={!detail.trim()}
              className="mb-2 mr-2 rounded-xl w-14 h-14 p-0 flex items-center justify-center shrink-0"
            >
              <Send size={24} />
            </Button>
          </div>
          {/* 글자 수 카운터 표시 */}
          <div className="text-right px-4 pb-2 text-gray-400 text-sm font-medium">
            {detail.length} / {maxLength}자
          </div>
        </div>
      )}
    </StepContainer>
  );
};

const FreeformStep = ({
  content,
  setContent,
  onSubmit,
}: {
  content: string;
  setContent: (text: string) => void;
  onSubmit: () => void;
}) => {
  const maxLength = 50; // 50자 제한 상수

  // 글자 수 제한 핸들러
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const text = e.target.value;
    if (text.length <= maxLength) {
      setContent(text);
    }
  };

  return (
    <StepContainer
      title="오늘의 일기"
      subtitle="오늘 있었던 일을 자유롭게 이야기해줘!"
    >
      <div className="w-full relative bg-white rounded-3xl shadow-xl border border-gray-100 p-2 flex flex-col animate-in fade-in">
        {/* 입력 영역과 버튼 */}
        <div className="flex items-end w-full">
          <textarea
            value={content}
            onChange={handleChange}
            placeholder={`오늘 급식 정말 맛있었어! 그리고... (${maxLength}자 이내)`}
            className="flex-1 bg-transparent focus:ring-0 resize-none text-xl p-4 min-h-[140px] outline-none"
          />
          <Button
            onClick={onSubmit}
            disabled={!content.trim()}
            className="mb-2 mr-2 rounded-xl w-14 h-14 p-0 flex items-center justify-center shrink-0"
          >
            <Send size={24} />
          </Button>
        </div>
        {/* 글자 수 카운터 */}
        <div className="text-right px-4 pb-2 text-gray-400 text-sm font-medium">
          {content.length} / {maxLength}자
        </div>
      </div>
    </StepContainer>
  );
};
