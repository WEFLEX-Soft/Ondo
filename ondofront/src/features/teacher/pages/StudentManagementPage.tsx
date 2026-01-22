import { useState } from 'react';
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
} from 'lucide-react';

// 1. 학생 목록
const STUDENTS = [
  { id: 1, name: '김도윤', number: 1, gender: '남' },
  { id: 2, name: '이서윤', number: 2, gender: '여' },
  { id: 3, name: '박지호', number: 3, gender: '남' },
];

// 2. 학생별 상세 데이터
const STUDENT_DETAILS: Record<number, any> = {
  1: {
    // 김도윤
    info: {
      birth: '2014.05.05 (만 11세)',
      address: '서울특별시 강남구 역삼동 개나리 아파트 101동 202호',
      phone: '010-1234-5678 (부)',
      emergency: '010-9876-5432 (모)',
      allergy: '복숭아, 고등어',
      blood: 'O형',
      physique: '145cm / 38kg',
      family: '부, 모, 여동생(1명)',
    },
    survey: [
      {
        q: '아이의 성격은 어떤가요?',
        a: '매우 활발하고 에너지가 넘칩니다. 친구들과 어울려 노는 것을 가장 좋아하고, 승부욕이 조금 강한 편이라 게임에서 지면 속상해하기도 합니다.',
      },
      {
        q: '가정에서 지도하고 있는 부분은?',
        a: '책상에 앉아 있는 습관을 기르려고 노력 중입니다. 게임 시간을 정해두고 지키도록 지도하고 있습니다.',
      },
      {
        q: '선생님께 바라는 점',
        a: '아이가 칭찬을 받으면 더 열심히 하는 스타일입니다. 작은 일에도 칭찬을 많이 해주시면 감사하겠습니다.',
      },
    ],
    intro: {
      title: '국가대표 축구선수를 꿈꾸는 김도윤입니다!',
      content:
        '안녕하세요! 저는 땀 흘리며 운동하는 것을 가장 좋아하는 김도윤입니다. 점심시간마다 운동장에서 축구하는 시간이 학교생활 중 가장 즐겁습니다.\n\n제가 좋아하는 과목은 체육이고, 조금 어려워하는 과목은 수학입니다. 하지만 끈기 있게 노력해서 수학왕도 되고 싶습니다.\n\n저의 장점은 친구가 무거운 짐을 들고 있을 때 먼저 다가가서 도와주는 것입니다. 앞으로 1년 동안 친구들과 사이좋게 지내고 싶습니다!',
      dream: '축구선수, 경찰관',
      hobby: '축구, 레고 조립',
    },
    diaries: [
      {
        id: 1,
        date: '2026.03.15',
        mood: 'HAPPY',
        content:
          '오늘 체육 시간에 피구를 했다. 우리 팀이 2대 1로 이겨서 정말 기분이 좋았다. 내가 마지막에 공을 피해서 이길 수 있었다.',
      },
      {
        id: 2,
        date: '2026.03.18',
        mood: 'SAD',
        content:
          '짝꿍이랑 지우개 때문에 조금 다퉜다. 내가 먼저 빌려달라고 예쁘게 말했어야 했는데 그냥 가져가서 친구가 화를 냈다. 내일 가서 미안하다고 사과해야겠다.',
      },
    ],
  },
  2: {
    // 이서윤
    info: {
      birth: '2014.08.12 (만 11세)',
      address: '서울특별시 강남구 논현동 장미 빌라 301호',
      phone: '010-2222-3333 (모)',
      emergency: '010-5555-6666 (부)',
      allergy: '없음',
      blood: 'A형',
      physique: '142cm / 34kg',
      family: '부, 모, 언니(1명)',
    },
    survey: [
      {
        q: '아이의 성격은 어떤가요?',
        a: '다소 내성적이고 조용한 편입니다. 낯을 조금 가리지만 친해지면 속깊은 이야기를 잘 합니다.',
      },
      {
        q: '가정에서 지도하고 있는 부분은?',
        a: '자신의 의사를 명확하게 표현하는 연습을 하고 있습니다.',
      },
      {
        q: '선생님께 바라는 점',
        a: '발표를 시키면 많이 긴장해합니다. 기다려주시면 천천히라도 잘 해낼 아이이니 지켜봐주세요.',
      },
    ],
    intro: {
      title: '세상을 예쁘게 그리고 싶은 이서윤',
      content:
        '반갑습니다. 저는 그림 그리기와 만들기 수업을 제일 좋아하는 이서윤입니다. 쉬는 시간에는 주로 도서관에서 책을 읽거나 연습장에 그림을 그립니다.\n\n저는 꼼꼼한 성격을 가지고 있습니다. 준비물이나 알림장을 빠뜨리지 않고 잘 챙깁니다. 친구들의 이야기를 잘 들어주는 것이 저의 장점이라고 생각합니다.\n\n올해는 발표할 때 떨지 않고 큰 목소리로 말하는 연습을 하고 싶습니다. 잘 부탁드립니다!',
      dream: '웹툰 작가, 디자이너',
      hobby: '다이어리 꾸미기, 그림 그리기',
    },
    diaries: [
      {
        id: 1,
        date: '2026.03.20',
        mood: 'HAPPY',
        content:
          '미술 시간에 봄꽃을 그렸다. 선생님께서 색칠을 꼼꼼하게 잘했다고 칭찬해주셔서 기분이 날아갈 것 같았다. 집에 가서 엄마한테도 보여드렸다.',
      },
    ],
  },
  3: {
    // 박지호
    info: {
      birth: '2014.01.20 (만 12세)',
      address: '서울특별시 서초구 서초동 무지개 아파트 505동',
      phone: '010-7777-8888 (모)',
      emergency: '010-9999-0000 (부)',
      allergy: '땅콩, 갑각류',
      blood: 'AB형',
      physique: '148cm / 40kg',
      family: '부, 모',
    },
    survey: [
      {
        q: '아이의 성격은 어떤가요?',
        a: '호기심이 많고 질문하는 것을 좋아합니다. 하나에 꽂히면 깊게 파고드는 집중력이 있습니다.',
      },
      {
        q: '가정에서 지도하고 있는 부분은?',
        a: '편식이 조금 심해서 골고루 먹도록 지도하고 있습니다.',
      },
      {
        q: '선생님께 바라는 점',
        a: '아이가 엉뚱한 질문을 하더라도 칭찬해주시고 호기심을 키워주시면 좋겠습니다.',
      },
    ],
    intro: {
      title: '미래의 노벨상 수상자, 박지호!',
      content:
        '안녕하세요. 저는 과학 실험과 로봇 조립을 사랑하는 박지호입니다. 집에서도 유튜브로 과학 채널을 즐겨 봅니다.\n\n가장 자신 있는 것은 큐브 맞추기입니다. 1분 안에 모든 면을 맞출 수 있습니다. 반 친구들에게 큐브 맞추는 법을 알려주고 싶습니다.\n\n올해 목표는 과학 경진대회에 나가서 상을 받는 것입니다. 열심히 하겠습니다!',
      dream: '로봇 공학자, 과학자',
      hobby: '큐브, 코딩 게임',
    },
    diaries: [],
  },
};

// 3. 관찰 기록 더미 데이터
const MOCK_OBSERVATIONS: Record<number, any[]> = {
  1: [
    {
      id: 1,
      date: '2026.03.15',
      category: '교우관계',
      content:
        '체육 시간에 팀 대항 피구 시합 중, 넘어진 친구를 일으켜 세워주고 격려하는 모습이 관찰됨. 리더십이 있고 배려심이 깊음.',
      tag: '긍정',
    },
    {
      id: 2,
      date: '2026.04.02',
      category: '학습태도',
      content:
        '수학 익힘책 문제 풀이 과정에서 어려움을 겪을 때 포기하지 않고 끝까지 질문하여 해결하려는 끈기를 보임.',
      tag: '성장',
    },
    {
      id: 3,
      date: '2026.04.20',
      category: '생활습관',
      content:
        '점심시간 급식 줄을 설 때 새치기를 하려는 모습이 보여 질서 지키기에 대해 지도함. 즉시 수긍하고 뒤로 가서 줄을 섬.',
      tag: '지도',
    },
  ],
  2: [
    {
      id: 1,
      date: '2026.03.10',
      category: '학습태도',
      content:
        '미술 시간에 독창적인 아이디어로 작품을 구상함. 색채 감각이 매우 뛰어남.',
      tag: '재능',
    },
    {
      id: 2,
      date: '2026.04.11',
      category: '교우관계',
      content:
        '모둠 활동 시 자신의 의견을 강하게 주장하여 친구들과 작은 마찰이 있었음. 경청의 중요성에 대해 이야기 나눔.',
      tag: '지도',
    },
  ],
  3: [
    {
      id: 1,
      date: '2026.03.22',
      category: '생활습관',
      content: '등교 시간이 규칙적이며 아침 자습 시간에 독서에 매우 집중함.',
      tag: '긍정',
    },
  ],
};

// 4. 상담 일지 더미 데이터
const MOCK_COUNSELING: Record<number, any[]> = {
  1: [
    {
      id: 1,
      date: '2026.03.05',
      type: '학부모',
      method: '전화',
      summary:
        '새 학기 적응 관련 상담. 도윤이가 반 친구들과 잘 어울리는지 걱정하심.',
      action: '교우 관계 관찰 후 알림장으로 피드백 드리기로 함.',
    },
    {
      id: 2,
      date: '2026.05.10',
      type: '학생',
      method: '대면',
      summary:
        '수학 단원평가 점수에 대한 고민 상담. 실수에 대한 두려움이 있어 격려함.',
      action: '보충 학습 자료 제공 및 칭찬 스티커 활용.',
    },
  ],
  2: [
    {
      id: 1,
      date: '2026.04.15',
      type: '학부모',
      method: '화상',
      summary: '가정 내 형제 간의 갈등으로 인한 스트레스 호소.',
      action: '학교에서도 감정 기복이 있는지 세심히 살피겠다고 안내함.',
    },
  ],
  3: [],
};

export default function StudentManagementPage() {
  const [selectedStudentId, setSelectedStudentId] = useState<number>(1);
  const [activeTab, setActiveTab] = useState<
    'INFO' | 'SURVEY' | 'INTRO' | 'DIARY' | 'OBSERVATION' | 'COUNSELING'
  >('INFO');

  const selectedStudent = STUDENTS.find((s) => s.id === selectedStudentId);
  const details = STUDENT_DETAILS[selectedStudentId];

  const TABS = [
    { id: 'INFO', label: '기본 정보', icon: User },
    { id: 'SURVEY', label: '기초조사서', icon: FileText },
    { id: 'INTRO', label: '자기소개서', icon: PenTool },
    { id: 'DIARY', label: '하루 일지', icon: BookOpen },
    { id: 'OBSERVATION', label: '관찰 기록', icon: Eye },
    { id: 'COUNSELING', label: '상담 일지', icon: MessageCircle },
  ];

  // 기분 이모지 렌더링 헬퍼
  const renderMood = (mood: string) => {
    switch (mood) {
      case 'HAPPY':
        return (
          <div className="flex items-center gap-1 text-green-500 font-bold bg-green-50 px-2 py-1 rounded-md">
            <Smile size={16} /> 좋음
          </div>
        );
      case 'SAD':
        return (
          <div className="flex items-center gap-1 text-blue-500 font-bold bg-blue-50 px-2 py-1 rounded-md">
            <Frown size={16} /> 속상
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-1 text-yellow-500 font-bold bg-yellow-50 px-2 py-1 rounded-md">
            <Meh size={16} /> 보통
          </div>
        );
    }
  };

  return (
    <div className="h-[calc(100vh-100px)] flex gap-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      {/* 왼쪽: 학생 목록 리스트 */}
      <div className="w-64 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
          <h2 className="font-bold text-gray-800">학생 명단</h2>
          <span className="text-xs font-bold text-gray-500 bg-white px-2 py-1 rounded-md border border-gray-200">
            {STUDENTS.length}명
          </span>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {STUDENTS.map((student) => (
            <button
              key={student.id}
              onClick={() => setSelectedStudentId(student.id)}
              className={`w-full text-left p-3 rounded-xl transition-all flex items-center justify-between ${
                selectedStudentId === student.id
                  ? 'bg-primary-50 text-primary-700 font-bold border border-primary-100'
                  : 'hover:bg-gray-50 text-gray-600'
              }`}
            >
              <div className="flex items-center gap-2">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                    selectedStudentId === student.id
                      ? 'bg-white text-primary-600'
                      : 'bg-gray-100 text-gray-500'
                  }`}
                >
                  {student.number}
                </div>
                <span>{student.name}</span>
              </div>
              <span className="text-xs text-gray-400">{student.gender}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 오른쪽: 상세 정보 영역 */}
      <div className="flex-1 bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col overflow-hidden">
        {/* 상단: 탭 메뉴 */}
        <div className="flex border-b border-gray-100 overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex-1 min-w-[100px] py-4 font-bold text-sm transition-colors relative flex items-center justify-center gap-2 ${
                  activeTab === tab.id
                    ? 'text-primary-600 bg-primary-50/50'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }`}
              >
                <Icon size={16} />
                {tab.label}
                {activeTab === tab.id && (
                  <div className="absolute bottom-0 left-0 w-full h-0.5 bg-primary-600" />
                )}
              </button>
            );
          })}
        </div>

        {/* 하단: 내용 영역 */}
        <div className="flex-1 p-8 overflow-y-auto bg-gray-50/30">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">
              {selectedStudent?.name} 학생의{' '}
              {TABS.find((t) => t.id === activeTab)?.label}
            </h2>
            {/* ✅ 수정: '새 기록 작성' 버튼 삭제됨 */}
          </div>

          {/* === 1. 기본 정보 === */}
          {activeTab === 'INFO' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <h3 className="text-sm font-bold text-gray-400 mb-4 uppercase flex items-center gap-2">
                  <User size={16} /> 인적 사항
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between border-b border-gray-50 pb-2">
                    <span className="text-gray-500">생년월일</span>
                    <span className="font-bold text-gray-900">
                      {details.info.birth}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-gray-50 pb-2">
                    <span className="text-gray-500">주소</span>
                    <span className="font-bold text-gray-900 text-right max-w-[60%]">
                      {details.info.address}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-gray-50 pb-2">
                    <span className="text-gray-500">가족 관계</span>
                    <span className="font-bold text-gray-900">
                      {details.info.family}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <h3 className="text-sm font-bold text-gray-400 mb-4 uppercase flex items-center gap-2">
                  <Phone size={16} /> 비상 연락망
                </h3>
                <div className="space-y-4">
                  <div className="flex justify-between border-b border-gray-50 pb-2">
                    <span className="text-gray-500">보호자</span>
                    <span className="font-bold text-gray-900">
                      {details.info.phone}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-gray-50 pb-2">
                    <span className="text-gray-500">비상시</span>
                    <span className="font-bold text-gray-900">
                      {details.info.emergency}
                    </span>
                  </div>
                </div>
              </div>

              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm md:col-span-2">
                <h3 className="text-sm font-bold text-gray-400 mb-4 uppercase flex items-center gap-2">
                  <FileText size={16} /> 건강 및 신체 정보
                </h3>
                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-gray-50 p-4 rounded-xl text-center">
                    <div className="text-xs text-gray-500 mb-1">
                      키 / 몸무게
                    </div>
                    <div className="font-bold text-lg text-gray-800">
                      {details.info.physique}
                    </div>
                  </div>
                  <div className="bg-red-50 p-4 rounded-xl text-center border border-red-100">
                    <div className="text-xs text-red-400 mb-1">알레르기</div>
                    <div className="font-bold text-lg text-red-600">
                      {details.info.allergy}
                    </div>
                  </div>
                  <div className="bg-gray-50 p-4 rounded-xl text-center">
                    <div className="text-xs text-gray-500 mb-1">혈액형</div>
                    <div className="font-bold text-lg text-gray-800">
                      {details.info.blood}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* === 2. 기초조사서 === */}
          {activeTab === 'SURVEY' && (
            <div className="space-y-4">
              {details.survey.map((item: any, idx: number) => (
                <div
                  key={idx}
                  className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm"
                >
                  <p className="font-bold text-gray-800 mb-3 flex gap-2">
                    <span className="text-primary-500">Q{idx + 1}.</span>{' '}
                    {item.q}
                  </p>
                  <div className="bg-gray-50 p-4 rounded-xl text-gray-600 leading-relaxed border-l-4 border-gray-200">
                    {item.a}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* === 3. 자기소개서 === */}
          {activeTab === 'INTRO' && (
            <div className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-orange-400 to-yellow-400"></div>

              <div className="text-center mb-8">
                <h3 className="text-2xl font-black text-gray-800 mb-2">
                  "{details.intro.title}"
                </h3>
                <div className="flex justify-center gap-4 mt-4">
                  <span className="px-3 py-1 bg-orange-50 text-orange-600 text-sm font-bold rounded-full">
                    ✨ 장래희망: {details.intro.dream}
                  </span>
                  <span className="px-3 py-1 bg-yellow-50 text-yellow-600 text-sm font-bold rounded-full">
                    ⚽ 취미: {details.intro.hobby}
                  </span>
                </div>
              </div>

              <div className="prose max-w-none text-gray-700 leading-8 whitespace-pre-line bg-gray-50 p-8 rounded-xl">
                {details.intro.content}
              </div>
            </div>
          )}

          {/* === 4. 하루 일지 (선생님 코멘트 삭제됨) === */}
          {activeTab === 'DIARY' && (
            <div className="space-y-6">
              {details.diaries && details.diaries.length > 0 ? (
                details.diaries.map((diary: any) => (
                  <div
                    key={diary.id}
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
                  >
                    <div className="bg-gray-50 p-4 border-b border-gray-100 flex justify-between items-center">
                      <span className="font-bold text-gray-700 flex items-center gap-2">
                        <Calendar size={16} /> {diary.date}
                      </span>
                      {renderMood(diary.mood)}
                    </div>
                    <div className="p-6">
                      <p className="text-gray-800 leading-relaxed font-medium">
                        {diary.content}
                      </p>
                      {/* ✅ 수정: 선생님 코멘트 영역 삭제됨 */}
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-gray-400 py-20 bg-white rounded-2xl border border-gray-100 border-dashed">
                  <BookOpen className="mx-auto mb-3 opacity-50" size={48} />
                  <p>📭 아직 등록된 일지가 없습니다.</p>
                </div>
              )}
            </div>
          )}

          {/* === 5. 관찰 기록 === */}
          {activeTab === 'OBSERVATION' && (
            <div className="space-y-4">
              {(MOCK_OBSERVATIONS[selectedStudentId] || []).length > 0 ? (
                MOCK_OBSERVATIONS[selectedStudentId].map((obs) => (
                  <div
                    key={obs.id}
                    className="bg-white p-5 rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs font-bold rounded-md">
                          {obs.category}
                        </span>
                        <span
                          className={`px-2 py-1 text-xs font-bold rounded-md ${
                            obs.tag === '긍정' || obs.tag === '재능'
                              ? 'bg-green-100 text-green-700'
                              : obs.tag === '지도'
                                ? 'bg-red-50 text-red-600'
                                : 'bg-blue-50 text-blue-600'
                          }`}
                        >
                          {obs.tag}
                        </span>
                      </div>
                      <span className="text-sm text-gray-400 flex items-center gap-1">
                        <Calendar size={14} /> {obs.date}
                      </span>
                    </div>
                    <p className="text-gray-700 leading-relaxed">
                      {obs.content}
                    </p>
                  </div>
                ))
              ) : (
                <div className="text-center text-gray-400 py-20">
                  기록이 없습니다.
                </div>
              )}
            </div>
          )}

          {/* === 6. 상담 일지 === */}
          {activeTab === 'COUNSELING' && (
            <div className="space-y-4">
              {(MOCK_COUNSELING[selectedStudentId] || []).length > 0 ? (
                MOCK_COUNSELING[selectedStudentId].map((couns) => (
                  <div
                    key={couns.id}
                    className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden"
                  >
                    <div className="bg-indigo-50/50 p-4 border-b border-indigo-50 flex justify-between items-center">
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-indigo-700 flex items-center gap-1">
                          <Calendar size={16} /> {couns.date}
                        </span>
                        <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                        <span className="text-sm font-medium text-gray-600 flex items-center gap-1">
                          <Users size={14} /> {couns.type}
                        </span>
                        <span className="w-1 h-1 bg-gray-300 rounded-full"></span>
                        <span className="text-sm font-medium text-gray-600 flex items-center gap-1">
                          {couns.method === '전화' ? (
                            <Phone size={14} />
                          ) : (
                            <Video size={14} />
                          )}
                          {couns.method}
                        </span>
                      </div>
                    </div>
                    <div className="p-5 space-y-3">
                      <div>
                        <span className="text-xs font-bold text-gray-400 block mb-1">
                          상담 내용
                        </span>
                        <p className="text-gray-800">{couns.summary}</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                        <span className="text-xs font-bold text-indigo-500 block mb-1">
                          조치 사항
                        </span>
                        <p className="text-sm text-gray-600">{couns.action}</p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center text-gray-400 py-20">
                  상담 기록이 없습니다.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
