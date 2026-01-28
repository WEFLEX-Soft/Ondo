import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Video, Calendar } from 'lucide-react';

// 1. 자녀 더미 데이터 (여러 명일 경우 테스트)
const CHILDREN = [
  { id: 1, name: "김민준", grade: "6학년 4반", img: "👦", school: "싸피초등학교" },
  { id: 2, name: "김서연", grade: "3학년 2반", img: "👧", school: "싸피초등학교" },
];

// 2. 시간표 더미 데이터
const TIME_TABLE = [
  { period: 1, mon: '국어', tue: '수학', wed: '체육', thu: '영어', fri: '과학' },
  { period: 2, mon: '수학', tue: '사회', wed: '음악', thu: '과학', fri: '국어' },
  { period: 3, mon: '영어', tue: '과학', wed: '미술', thu: '체육', fri: '수학' },
  { period: 4, mon: '사회', tue: '도덕', wed: '미술', thu: '국어', fri: '실과' },
  { period: 5, mon: '점심', tue: '점심', wed: '점심', thu: '점심', fri: '점심' }, // 점심시간
  { period: 6, mon: '체육', tue: '영어', wed: '', thu: '동아리', fri: '사회' },
];

export default function ParentDashboard() {
  const navigate = useNavigate();
  const [currentChildIdx, setCurrentChildIdx] = useState(0);

  // 자녀 전환 함수
  const nextChild = () => {
    setCurrentChildIdx((prev) => (prev + 1) % CHILDREN.length);
  };

  const prevChild = () => {
    setCurrentChildIdx((prev) => (prev - 1 + CHILDREN.length) % CHILDREN.length);
  };

  const currentChild = CHILDREN[currentChildIdx];

  return (
    <div className="h-[calc(100vh-100px)] animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
        
        {/* ==============================================
            [왼쪽] 이번 주 시간표 (2칸 차지)
           ============================================== */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex flex-col">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              <Calendar className="text-primary-500" size={24} />
              이번 주 시간표
            </h2>
            <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
              {currentChild.name} 학생
            </span>
          </div>

          {/* 시간표 테이블 */}
          <div className="flex-1 bg-white rounded-2xl overflow-hidden flex flex-col">
            {/* 요일 헤더 */}
            <div className="grid grid-cols-6 text-center py-3 bg-gray-50 border-b border-gray-100 font-bold text-gray-600">
              <div className="text-gray-400">교시</div>
              <div>월</div>
              <div>화</div>
              <div>수</div>
              <div>목</div>
              <div>금</div>
            </div>
            
            {/* 시간표 내용 */}
            <div className="flex-1 flex flex-col">
              {TIME_TABLE.map((row, idx) => (
                <div 
                  key={idx} 
                  className={`flex-1 grid grid-cols-6 text-center items-center border-b border-gray-50 last:border-0 ${
                    row.mon === '점심' ? 'bg-orange-50/30' : ''
                  }`}
                >
                  <div className="font-bold text-gray-400 text-sm">{row.period}</div>
                  {['mon', 'tue', 'wed', 'thu', 'fri'].map((day) => (
                    <div key={day} className="h-full flex items-center justify-center">
                      <span className={`text-sm font-medium ${row.mon === '점심' ? 'text-orange-400 font-bold' : 'text-gray-700'}`}>
                        {(row as any)[day]}
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ==============================================
            [오른쪽] 자녀 카드 & 상담 일정 (1칸 차지)
           ============================================== */}
        <div className="space-y-6 flex flex-col">
          
          {/* 1. 자녀 정보 카드 (슬라이더 형태) */}
          <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 relative text-center">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-6">My Children</h3>
            
            <div className="flex flex-col items-center">
               {/* 프로필 이미지 영역 */}
               <div className="w-28 h-28 bg-yellow-50 rounded-full flex items-center justify-center text-6xl mb-4 shadow-inner ring-4 ring-white">
                 {currentChild.img}
               </div>
               
               {/* 이름 및 학교 정보 */}
               <h2 className="text-2xl font-extrabold text-gray-900 mb-1">{currentChild.name}</h2>
               <p className="text-gray-500 text-sm mb-3">{currentChild.school}</p>
               <span className="bg-primary-50 text-primary-700 px-4 py-1.5 rounded-full text-sm font-bold">
                 {currentChild.grade}
               </span>
            </div>

            {/* 좌우 화살표 버튼 (자녀가 2명 이상일 때만 표시) */}
            {CHILDREN.length > 1 && (
              <>
                <button 
                  onClick={prevChild} 
                  className="absolute left-4 top-1/2 -translate-y-1/2 p-2 bg-white hover:bg-gray-50 text-gray-400 hover:text-gray-900 rounded-full shadow-sm border border-gray-100 transition-all"
                >
                  <ChevronLeft size={20} />
                </button>
                <button 
                  onClick={nextChild} 
                  className="absolute right-4 top-1/2 -translate-y-1/2 p-2 bg-white hover:bg-gray-50 text-gray-400 hover:text-gray-900 rounded-full shadow-sm border border-gray-100 transition-all"
                >
                  <ChevronRight size={20} />
                </button>
              </>
            )}
            
            {/* 인디케이터 (점) */}
            {CHILDREN.length > 1 && (
              <div className="flex justify-center gap-2 mt-6">
                {CHILDREN.map((_, idx) => (
                  <div 
                    key={idx}
                    className={`w-2 h-2 rounded-full transition-colors ${
                      idx === currentChildIdx ? 'bg-primary-500' : 'bg-gray-200'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          {/* 2. 상담 일정 카드 */}
          <div className="bg-white p-6 rounded-3xl shadow-sm border border-gray-100 flex-1 flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-gray-900">상담 일정</h3>
              <button 
                onClick={() => navigate('/parent/counseling')}
                className="text-xs text-gray-400 hover:text-primary-600 underline"
              >
                더보기
              </button>
            </div>
            
            <div className="space-y-4">
              {/* 상담 일정 아이템 */}
              <div className="bg-indigo-50 p-5 rounded-2xl border border-indigo-100 relative overflow-hidden group">
                <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-110 transition-transform">
                  <Video size={60} className="text-indigo-600" />
                </div>
                
                <div className="flex items-start gap-3 relative z-10">
                  <div className="bg-white text-indigo-600 font-extrabold px-2.5 py-1 rounded-lg text-xs shadow-sm">
                    D-2
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">정기 화상 상담</h4>
                    <p className="text-sm text-gray-600 mt-1">1월 24일 (금) 14:00</p>
                    <p className="text-xs text-indigo-500 mt-2 font-medium">
                      김싸피 담임 선생님
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => navigate('/parent/meeting')}
                  className="mt-4 w-full py-2.5 bg-indigo-500 hover:bg-indigo-600 text-white text-sm font-bold rounded-xl transition-colors shadow-indigo-200 shadow-md flex items-center justify-center gap-2"
                >
                  <Video size={16} />
                  상담실 입장
                </button>
              </div>

              {/* 일정이 없을 때 보여줄 UI (주석 처리) */}
              {/* <div className="flex-1 flex flex-col items-center justify-center text-gray-400 py-8">
                <Calendar size={32} className="mb-2 opacity-50" />
                <p className="text-sm">예정된 상담이 없습니다.</p>
              </div> 
              */}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}