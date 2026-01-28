import { useState, useEffect } from 'react';
import { apiClient } from '@/api/apiClient';
import ParentConnector from '../components/ParentConnector'; // 1. ParentConnector 컴포넌트 임포트
import {
  User,
  FileText,
  PenTool,
  BookOpen,
  Eye,
  MessageCircle,
  Calendar,
  Phone,
  Video,
  Users,
  Smile,
  Frown,
  Meh,
  Loader, 
  CheckCircle,
  ArrowLeft,
} from 'lucide-react';

// --- 더미 데이터 영역 ---

const STUDENT_DETAILS: Record<number, any> = {
  1: {
    info: { birth: '2014.05.05 (만 11세)', address: '서울특별시 강남구 역삼동 개나리 아파트 101동 202호', phone: '010-1234-5678 (부)', emergency: '010-9876-5432 (모)', allergy: '복숭아, 고등어', blood: 'O형', physique: '145cm / 38kg', family: '부, 모, 여동생(1명)' },
    survey: [ { q: '아이의 성격은 어떤가요?', a: '매우 활발하고 에너지가 넘칩니다.' }, { q: '가정에서 지도하고 있는 부분은?', a: '책상에 앉아 있는 습관을 기르려고 노력 중입니다.' }, { q: '선생님께 바라는 점', a: '아이가 칭찬을 받으면 더 열심히 하는 스타일입니다.' } ],
    intro: { title: '국가대표 축구선수를 꿈꾸는 김도윤입니다!', content: '안녕하세요! 저는 땀 흘리며 운동하는 것을 가장 좋아하는 김도윤입니다.', dream: '축구선수, 경찰관', hobby: '축구, 레고 조립' },
    diaries: [ { id: 1, date: '2026.03.15', mood: 'HAPPY', content: '오늘 체육 시간에 피구를 했다.' }, { id: 2, date: '2026.03.18', mood: 'SAD', content: '짝꿍이랑 지우개 때문에 조금 다퉜다.' } ],
  },
  2: {
    info: { birth: '2014.08.12 (만 11세)', address: '서울특별시 강남구 논현동 장미 빌라 301호', phone: '010-2222-3333 (모)', emergency: '010-5555-6666 (부)', allergy: '없음', blood: 'A형', physique: '142cm / 34kg', family: '부, 모, 언니(1명)' },
    survey: [ { q: '아이의 성격은 어떤가요?', a: '다소 내성적이고 조용한 편입니다.' }, { q: '선생님께 바라는 점', a: '발표를 시키면 많이 긴장해합니다.' } ],
    intro: { title: '세상을 예쁘게 그리고 싶은 이서윤', content: '반갑습니다. 저는 그림 그리기와 만들기 수업을 제일 좋아합니다.', dream: '웹툰 작가, 디자이너', hobby: '다이어리 꾸미기, 그림 그리기' },
    diaries: [ { id: 1, date: '2026.03.20', mood: 'HAPPY', content: '미술 시간에 봄꽃을 그렸다.' } ],
  },
  3: {
    info: { birth: '2014.01.20 (만 12세)', address: '서울특별시 서초구 서초동 무지개 아파트 505동', phone: '010-7777-8888 (모)', emergency: '010-9999-0000 (부)', allergy: '땅콩, 갑각류', blood: 'AB형', physique: '148cm / 40kg', family: '부, 모' },
    survey: [ { q: '아이의 성격은 어떤가요?', a: '호기심이 많고 질문하는 것을 좋아합니다.' } ],
    intro: { title: '미래의 노벨상 수상자, 박지호!', content: '안녕하세요. 저는 과학 실험과 로봇 조립을 사랑하는 박지호입니다.', dream: '로봇 공학자, 과학자', hobby: '큐브, 코딩 게임' },
    diaries: [],
  },
};

const MOCK_OBSERVATIONS: Record<number, any[]> = {
  1: [ { id: 1, date: '2026.03.15', category: '교우관계', content: '넘어진 친구를 일으켜 세워줌.', tag: '긍정' }, { id: 2, date: '2026.04.02', category: '학습태도', content: '포기하지 않고 질문하여 해결하려는 끈기를 보임.', tag: '성장' } ],
  2: [ { id: 1, date: '2026.03.10', category: '학습태도', content: '독창적인 아이디어로 작품을 구상함.', tag: '재능' } ],
  3: [],
};

const MOCK_COUNSELING: Record<number, any[]> = {
  1: [
    { id: 1, date: '2026.03.05', type: '학부모', method: '전화', summary: '새 학기 적응 관련 상담.', action: '교우 관계 관찰 후 피드백 드리기로 함.', status: 'COMPLETED' },
    { id: 2, date: '2026.05.10', type: '학생', method: '대면', summary: '수학 단원평가 점수에 대한 고민 상담.', action: '보충 학습 자료 제공.', status: 'COMPLETED' },
    { id: 3, date: '2026.05.20', type: '학부모', method: '화상', summary: '친구 관계 문제로 인한 상담.', action: 'STT/AI 분석 진행 중...', status: 'PROCESSING' },
  ],
  2: [ { id: 1, date: '2026.04.15', type: '학부모', method: '화상', summary: '가정 내 형제 간의 갈등으로 인한 스트레스 호소.', action: '학교에서도 감정 기복 관찰 예정.', status: 'COMPLETED' } ],
  3: [],
};

const dummySTT = [
    { speaker: "교사", text: "안녕하세요, 어머님. 오늘 철수 학교 생활 관련해서 잠시 이야기 나누고자 시간 요청드렸습니다." },
    { speaker: "학부모", text: "네, 선생님. 철수가 요새 집에서도 통 말이 없어서 걱정이었는데 무슨 일 있나요?" },
    { speaker: "교사", text: "다름이 아니라, 최근 철수가 쉬는 시간에 혼자 있는 시간이 많아져서요." },
];

const dummySummary = `1. 상담 목적: 학생(철수)의 교우 관계 및 학교 생활 적응 문제 논의\n2. 학부모 의견: 최근 학생이 가정에서도 말수가 줄어 걱정하고 있었음\n3. 교사 조치 계획: 학생과의 개별 면담을 통해 친구 관계 회복 지원 예정`;

export default function StudentManagementPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<string>('INFO');
  const [classroomId, setClassroomId] = useState<number | null>(null); // 2. classroomId 상태 추가

  // 상담일지 상세 페이지를 위한 상태
  const [viewingCounselingId, setViewingCounselingId] = useState<number | null>(null);
  const [logText, setLogText] = useState('');
  const [diaryList, setDiaryList] = useState<any[]>([]);
  const [diaryLoading, setDiaryLoading] = useState(false);

  // 학생 목록 가져오기
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        const classRes = await apiClient.get('/classrooms');
        const classrooms = classRes.data?.data?.classrooms || [];
        if (classrooms.length > 0) {
          const currentClassroomId = classrooms[0].id;
          setClassroomId(currentClassroomId); // 3. classroomId 상태 설정
          const res = await apiClient.get(`/teacher/${currentClassroomId}/students`);
          const list = res.data?.data || [];
          // ParentConnector에 memberId가 필요하므로, 학생 목록 API 응답에 memberId가 포함되어야 합니다.
          setStudents(list);
          if (list.length > 0) setSelectedStudentId(list[0].studentId);
        }
      } catch (e) {
        console.error('학생 목록 조회 실패:', e);
      }
    };
    fetchStudents();
  }, []);

  // 일지 가져오기
  useEffect(() => {
    if (activeTab === 'DIARY' && selectedStudentId) {
      setDiaryLoading(true);
      apiClient.get(`/teacher/${selectedStudentId}/diary`)
        .then((res) => {
          setDiaryList(res.data?.data?.diaries || []);
        })
        .catch(() => setDiaryList([]))
        .finally(() => setDiaryLoading(false));
    }
  }, [activeTab, selectedStudentId]);

  const selectedStudent = students.find((s) => s.studentId === selectedStudentId);
  const details = STUDENT_DETAILS[selectedStudentId ?? 0];

  const TABS = [ { id: 'INFO', label: '기본 정보', icon: User }, { id: 'SURVEY', label: '기초조사서', icon: FileText }, { id: 'INTRO', label: '자기소개서', icon: PenTool }, { id: 'DIARY', label: '하루 일지', icon: BookOpen }, { id: 'OBSERVATION', label: '관찰 기록', icon: Eye }, { id: 'COUNSELING', label: '상담 일지', icon: MessageCircle } ];

  const renderMood = (mood: string) => { /* ... */ };

  // 상담일지 상세 페이지 렌더링
  const renderCounselingDetail = () => {
    return (
      <div className="flex flex-col h-full gap-6 animate-in fade-in">
         {/* 뒤로가기 버튼 및 헤더 */}
        <div className="flex items-center gap-4 pb-4 border-b border-gray-100">
            <button 
                onClick={() => setViewingCounselingId(null)}
                className="p-2 hover:bg-gray-100 rounded-full"
            >
                <ArrowLeft size={20} />
            </button>
            <h2 className="text-2xl font-bold text-gray-900">
              {selectedStudent?.name} 학생 상담일지 상세
            </h2>
        </div>
        
        <div className="flex-1 flex gap-6 overflow-hidden">
            {/* 왼쪽: STT */}
            <div className="w-1/2 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
                <div className="p-5 border-b border-gray-100 bg-gray-50"><h2 className="text-xl font-bold text-gray-800">📜 상담 대화 전문 (STT)</h2></div>
                <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-gray-50/50">
                    {dummySTT.map((msg, idx) => (
                        <div key={idx} className={`flex flex-col ${msg.speaker === "교사" ? "items-end" : "items-start"}`}>
                            <span className="text-xs text-gray-500 mb-1">{msg.speaker}</span>
                            <div className={`max-w-[80%] px-4 py-3 rounded-xl text-sm shadow-sm ${msg.speaker === "교사" ? "bg-primary-50 text-gray-800" : "bg-white text-gray-700"}`}>{msg.text}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* 오른쪽: 요약 + 일지작성 */}
            <div className="w-1/2 flex flex-col gap-6">
                <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
                    <div className="p-5 border-b border-gray-100 bg-blue-50"><h2 className="text-xl font-bold text-gray-800">🤖 AI 핵심 요약</h2></div>
                    <div className="flex-1 p-6 overflow-y-auto"><pre className="whitespace-pre-wrap font-sans text-gray-700">{dummySummary.trim()}</pre></div>
                </div>
                <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
                    <div className="p-5 border-b border-gray-100 bg-orange-50"><h2 className="text-xl font-bold text-gray-800">📝 상담일지 작성</h2></div>
                    <textarea className="flex-1 p-6 resize-none focus:outline-none" placeholder="상담 내용을 바탕으로 특이사항이나 지도 계획을 작성하세요..." value={logText} onChange={(e) => setLogText(e.target.value)} />
                    <div className="p-4 border-t border-gray-100 flex justify-end"><button onClick={() => alert("저장되었습니다.")} className="px-8 py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl">저장 및 종료</button></div>
                </div>
            </div>
        </div>
      </div>
    );
  };

  return (
    <div className="h-[calc(100vh-100px)] flex gap-6 animate-in fade-in">
      {/* 왼쪽: 학생 목록 리스트 */}
      <div className="w-64 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
            <h2 className="font-bold text-gray-800">학생 명단</h2>
            <span className="text-xs font-bold text-gray-500 bg-white px-2 py-1 rounded-md border border-gray-200">{students.length}명</span>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {students.map((student) => (
                <button key={student.studentId} onClick={() => { setSelectedStudentId(student.studentId); setViewingCounselingId(null); }} className={`w-full text-left p-3 rounded-xl transition-all flex items-center justify-between ${selectedStudentId === student.studentId ? 'bg-primary-50 text-primary-700 font-bold' : 'hover:bg-gray-50 text-gray-600'}`}>
                    <div className="flex items-center gap-2"><div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${selectedStudentId === student.studentId ? 'bg-white text-primary-600' : 'bg-gray-100 text-gray-500'}`}>{student.studentNumber}</div><span>{student.name}</span></div><span className="text-xs text-gray-400">{student.gender === 'MALE' ? '남' : '여'}</span>
                </button>
            ))}
        </div>
      </div>

      {/* 오른쪽: 상세 정보 영역 */}
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
        <div className="flex border-b border-gray-100 overflow-x-auto">
            {TABS.map((tab) => {
                const Icon = tab.icon;
                return (
                <button key={tab.id} onClick={() => { setActiveTab(tab.id); setViewingCounselingId(null); }} className={`flex-1 min-w-[100px] py-4 font-bold text-sm transition-colors relative flex items-center justify-center gap-2 ${activeTab === tab.id ? 'text-primary-600' : 'text-gray-500 hover:bg-gray-50'}`}>
                    <Icon size={16} />{tab.label}
                    {activeTab === tab.id && (<div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-600" />)}
                </button>
                );
            })}
        </div>

        <div className="flex-1 p-8 overflow-y-auto bg-gray-50/30">
            {/* === 6. 상담 일지 (새로운 UI 적용) === */}
            {activeTab === 'COUNSELING' ? (
                viewingCounselingId ? renderCounselingDetail() : (
                    <>
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">{selectedStudent?.name} 학생의 상담 일지 목록</h2>
                        <div className="space-y-4">
                            {(MOCK_COUNSELING[selectedStudentId!] || []).length > 0 ? (
                                MOCK_COUNSELING[selectedStudentId!].map((couns) => (
                                <button
                                    key={couns.id}
                                    onClick={() => couns.status === 'COMPLETED' && setViewingCounselingId(couns.id)}
                                    disabled={couns.status !== 'COMPLETED'}
                                    className="w-full text-left bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden p-5 transition-all hover:shadow-md disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-sm"
                                >
                                    <div className="flex justify-between items-center mb-3">
                                        <div className="flex items-center gap-3">
                                            <span className="font-bold text-indigo-700 flex items-center gap-1"><Calendar size={16} /> {couns.date}</span>
                                            <span className="text-sm font-medium text-gray-600 flex items-center gap-1"><Users size={14} /> {couns.type}</span>
                                            <span className="text-sm font-medium text-gray-600 flex items-center gap-1">{couns.method === '전화' ? <Phone size={14} /> : <Video size={14} />} {couns.method}</span>
                                        </div>
                                        {couns.status === 'COMPLETED' ? (
                                            <span className="flex items-center gap-1 text-xs font-bold text-green-600 bg-green-100 px-2 py-1 rounded-full"><CheckCircle size={14} /> 분석 완료</span>
                                        ) : (
                                            <span className="flex items-center gap-1 text-xs font-bold text-blue-600 bg-blue-100 px-2 py-1 rounded-full animate-pulse"><Loader size={14} className="animate-spin" /> 분석 중</span>
                                        )}
                                    </div>
                                    <p className="text-gray-800">{couns.summary}</p>
                                </button>
                                ))
                            ) : (
                                <div className="text-center text-gray-400 py-20">상담 기록이 없습니다.</div>
                            )}
                        </div>
                    </>
                )
            ) : (
                <>
                    <div className="flex justify-between items-center mb-6"><h2 className="text-2xl font-bold text-gray-900">{selectedStudent?.name} 학생의 {TABS.find((t) => t.id === activeTab)?.label}</h2></div>
                    {/* 4. ParentConnector 렌더링 */}
                    {activeTab === 'INFO' && (
                      <div>
                        {classroomId && selectedStudent ? (
                          <ParentConnector classroomId={classroomId} student={selectedStudent} />
                        ) : (
                          <div className="text-center text-gray-400 py-20">학생을 선택해주세요.</div>
                        )}
                        {/* 여기에 다른 기본 정보들을 추가할 수 있습니다. 예: details.info */}
                      </div>
                    )}
                    {activeTab === 'SURVEY' && <div>{/* SURVEY 탭 내용 */}</div>}
                    {activeTab === 'INTRO' && <div>{/* INTRO 탭 내용 */}</div>}
                    {activeTab === 'DIARY' && (
                      <div className="space-y-4">
                        {diaryLoading ? (
                          <div className="text-center text-gray-400 py-20 flex items-center justify-center gap-2"><Loader size={16} className="animate-spin" /> 불러오는 중...</div>
                        ) : diaryList.length > 0 ? (
                          diaryList.map((diary: any) => (
                            <div key={diary.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                              <div className="flex items-center justify-between mb-3">
                                <span className="font-bold text-indigo-700 flex items-center gap-1">
                                  <Calendar size={16} /> {diary.diaryDate}
                                </span>
                                <div className="flex items-center gap-2">
                                  {diary.mood === 'HAPPY' && <span className="flex items-center gap-1 text-xs font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded-full"><Smile size={14} /> 좋음</span>}
                                  {diary.mood === 'NORMAL' && <span className="flex items-center gap-1 text-xs font-bold text-gray-600 bg-gray-100 px-2 py-1 rounded-full"><Meh size={14} /> 보통</span>}
                                  {diary.mood === 'SAD' && <span className="flex items-center gap-1 text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded-full"><Frown size={14} /> 슬픔</span>}
                                </div>
                              </div>
                              <p className="text-gray-800 mb-4">{diary.content}</p>
                              {/* AI 감정분석 결과 */}
                              {diary.aiEmotion ? (
                                <div className="bg-purple-50 rounded-xl p-4 border border-purple-100">
                                  <div className="flex items-center gap-2 mb-2">
                                    <span className="text-xs font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded-full">AI 감정분석</span>
                                    {diary.aiEmotion === 'HAPPY' && <span className="flex items-center gap-1 text-xs font-bold text-amber-600"><Smile size={12} /> 긍정</span>}
                                    {diary.aiEmotion === 'NORMAL' && <span className="flex items-center gap-1 text-xs font-bold text-gray-600"><Meh size={12} /> 보통</span>}
                                    {diary.aiEmotion === 'SAD' && <span className="flex items-center gap-1 text-xs font-bold text-blue-600"><Frown size={12} /> 부정</span>}
                                  </div>
                                  <p className="text-sm text-purple-900">{diary.aiAnalysis}</p>
                                </div>
                              ) : (
                                <div className="bg-gray-50 rounded-xl p-3 border border-gray-100 flex items-center gap-2 text-xs text-gray-400">
                                  <Loader size={12} className="animate-spin" /> AI 감정분석 대기 중...
                                </div>
                              )}
                            </div>
                          ))
                        ) : (
                          <div className="text-center text-gray-400 py-20">작성된 일지가 없습니다.</div>
                        )}
                      </div>
                    )}
                    {activeTab === 'OBSERVATION' && <div>{/* OBSERVATION 탭 내용 */}</div>}
                </>
            )}
        </div>
      </div>
    </div>
  );
}