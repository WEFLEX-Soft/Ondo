import { useState } from 'react';

export default function ObservationRecordPage() {
  const [recordContent, setRecordContent] = useState('');
  
  // ✅ 카테고리와 태그 상태 추가
  const [selectedCategory, setSelectedCategory] = useState('교우관계');
  const [selectedTag, setSelectedTag] = useState('긍정');

  const CATEGORIES = ['교우관계', '학습태도', '생활습관', '건강/신체'];
  const TAGS = ['긍정', '성장', '지도', '재능'];

  // 나이스 붙여넣기 (클립보드 복사)
  const handleCopyToNeis = () => {
    if (!recordContent) return alert('내용을 입력해주세요!');
    navigator.clipboard.writeText(recordContent);
    alert('✅ 내용이 복사되었습니다!\n나이스(NEIS) 화면에서 Ctrl+V 하세요.');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center space-y-2 mb-8">
        <h1 className="text-3xl font-bold text-gray-900">관찰 기록 작성 📝</h1>
        <p className="text-gray-500">학생들의 행동발달 사항을 기록하고 나이스에 간편하게 옮기세요.</p>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 space-y-6">
        {/* 1. 학생 선택 */}
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">학생 선택</label>
          <select className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none">
            <option>1번 김도윤</option>
            <option>2번 이서윤</option>
            <option>3번 박지호</option>
          </select>
        </div>

        {/* ✅ 2. 카테고리(영역) 선택 */}
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">관찰 영역 (카테고리)</label>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 text-sm font-bold rounded-xl border transition-all ${
                  selectedCategory === cat 
                  ? 'bg-orange-100 text-orange-600 border-orange-200 ring-2 ring-orange-100' 
                  : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* ✅ 3. 유형(태그) 선택 */}
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">발달 유형 (태그)</label>
          <div className="flex flex-wrap gap-2">
            {TAGS.map(tag => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`px-4 py-2 text-sm font-bold rounded-xl border transition-all ${
                  selectedTag === tag 
                  ? 'bg-indigo-100 text-indigo-600 border-indigo-200 ring-2 ring-indigo-100' 
                  : 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50'
                }`}
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>

        {/* 4. 기록 내용 작성 */}
        <div>
          <label className="block text-sm font-bold text-gray-700 mb-2">관찰 내용</label>
          <textarea
            value={recordContent}
            onChange={(e) => setRecordContent(e.target.value)}
            className="w-full h-48 p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-primary-500 outline-none resize-none bg-gray-50/50"
            placeholder="학생의 행동 특성 및 종합 의견을 작성해주세요..."
          />
          <div className="flex justify-between mt-2">
            {/* 빠른 키워드 (하단 배치) */}
            <div className="flex gap-2 flex-wrap">
              {['배려심이 깊음', '리더십이 있음', '과제 수행 우수', '친구 관계 원만', '책임감'].map((keyword) => (
                <button
                  key={keyword}
                  onClick={() => setRecordContent((prev) => prev + (prev ? ' ' : '') + keyword)}
                  className="px-2 py-1 bg-gray-100 text-gray-600 rounded-md text-xs hover:bg-gray-200 transition-colors"
                >
                  + {keyword}
                </button>
              ))}
            </div>
            <div className="text-xs text-gray-400 self-end">
              공백 포함 {recordContent.length}자
            </div>
          </div>
        </div>

        {/* 5. 하단 버튼 */}
        <div className="flex gap-4 pt-4 border-t border-gray-100">
          <button 
            onClick={() => setRecordContent('')}
            className="px-6 py-3 text-gray-500 font-bold hover:bg-gray-100 rounded-xl transition-colors"
          >
            초기화
          </button>
          <button 
            onClick={handleCopyToNeis}
            className="flex-1 bg-green-500 hover:bg-green-600 text-white font-bold py-3 rounded-xl shadow-lg shadow-green-500/30 transition-all flex items-center justify-center gap-2"
          >
            📋 나이스(NEIS) 형식으로 복사하기
          </button>
          <button className="flex-1 bg-primary-500 hover:bg-primary-600 text-white font-bold py-3 rounded-xl shadow-lg shadow-primary-500/30 transition-all">
            저장하기
          </button>
        </div>
      </div>
    </div>
  );
}