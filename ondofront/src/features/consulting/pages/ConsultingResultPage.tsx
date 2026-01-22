import { useState } from "react";

interface ConsultingResultPageProps {
    onSave: () => void;
    initialMemo: string;
}

export const ConsultingResultPage = ({ onSave, initialMemo }: ConsultingResultPageProps) => {
    // 발표용 더미 데이터 (STT)
    const dummySTT = [
        { speaker: "교사", text: "안녕하세요, 어머님. 오늘 철수 학교 생활 관련해서 잠시 이야기 나누고자 시간 요청드렸습니다." },
        { speaker: "학부모", text: "네, 선생님. 철수가 요새 집에서도 통 말이 없어서 걱정이었는데 무슨 일 있나요?" },
        { speaker: "교사", text: "다름이 아니라, 최근 철수가 쉬는 시간에 혼자 있는 시간이 많아져서요. 혹시 교우 관계에 대해 집에서 이야기한 게 있나 싶어서 여쭤봅니다." },
        { speaker: "학부모", text: "아, 그렇군요... 사실 지난주에 친한 친구랑 다퉜다는 이야기를 잠깐 하긴 했는데 그게 영향이 있나 보네요." },
        { speaker: "교사", text: "그렇군요. 그럼 제가 내일 철수랑 따로 면담을 좀 진행해서 친구랑 화해할 수 있도록 지도해보겠습니다." },
        { speaker: "학부모", text: "네, 선생님께서 신경 써주시면 정말 감사하겠습니다. 집에서도 잘 타일러 볼게요." },
        { speaker: "교사", text: "네, 너무 걱정하지 마시고 추후에 또 연락드리겠습니다. 감사합니다." },
        // ... 스크롤 테스트를 위해 내용이 더 있다고 가정
    ];

    // 발표용 더미 데이터 (AI 요약)
    const dummySummary = `
1. 상담 목적: 학생(철수)의 교우 관계 및 학교 생활 적응 문제 논의
2. 학부모 의견: 최근 학생이 가정에서도 말수가 줄어 걱정하고 있었으며, 지난주 친구와의 다툼이 있었음을 공유함
3. 교사 조치 계획: 학생과의 개별 면담을 통해 친구 관계 회복 지원 예정
4. 합의 사항: 가정과 학교가 연계하여 학생의 심리 상태를 지속적으로 관찰하기로 함
    `;

    // 교사 상담일지 작성 state
    const [log, setLog] = useState(initialMemo);

    return (
        <div className="flex h-screen bg-gray-100 p-6 gap-6 font-sans">
            {/* [구역 1] 왼쪽: 상담 전문 (STT) - 전체의 50% */}
            <div className="w-1/2 bg-white rounded-2xl shadow-md flex flex-col overflow-hidden">
                <div className="p-5 border-b border-gray-100 bg-gray-50">
                    <h2 className="text-xl font-bold text-gray-800">📜 상담 대화 전문 (STT)</h2>
                </div>
                <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-gray-50/50">
                    {dummySTT.map((msg, idx) => (
                        <div key={idx} className={`flex flex-col ${msg.speaker === "교사" ? "items-end" : "items-start"}`}>
                            <span className="text-xs text-gray-500 mb-1">{msg.speaker}</span>
                            <div className={`max-w-[80%] px-4 py-3 rounded-xl text-sm leading-relaxed shadow-sm ${
                                msg.speaker === "교사" 
                                    ? "bg-primary-50 text-gray-800 rounded-tr-none border border-primary-100" 
                                    : "bg-white text-gray-700 rounded-tl-none border border-gray-200"
                            }`}>
                                {msg.text}
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* 오른쪽: 요약 + 상담일지 - 전체의 50% */}
            <div className="w-1/2 flex flex-col gap-6">
                
                {/* [구역 2] 오른쪽 상단: AI 요약 */}
                <div className="flex-1 bg-white rounded-2xl shadow-md flex flex-col overflow-hidden">
                    <div className="p-5 border-b border-gray-100 bg-blue-50 flex justify-between items-center">
                        <h2 className="text-xl font-bold text-gray-800">🤖 AI 핵심 요약</h2>
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-bold">Auto-Generated</span>
                    </div>
                    <div className="flex-1 p-6 overflow-y-auto">
                        <pre className="whitespace-pre-wrap font-sans text-gray-700 leading-loose text-sm">
                            {dummySummary.trim()}
                        </pre>
                    </div>
                </div>

                {/* [구역 3] 오른쪽 하단: 상담일지 작성 (교사 타이핑) */}
                <div className="flex-1 bg-white rounded-2xl shadow-md flex flex-col overflow-hidden">
                    <div className="p-5 border-b border-gray-100 bg-orange-50 flex justify-between items-center">
                        <h2 className="text-xl font-bold text-gray-800">📝 상담일지 작성</h2>
                        <span className="text-xs text-gray-500">교사 작성 필수</span>
                    </div>
                    <textarea 
                        className="flex-1 p-6 resize-none focus:outline-none focus:bg-gray-50 text-gray-700 leading-relaxed"
                        placeholder="상담 내용을 바탕으로 특이사항이나 지도 계획을 작성하세요..."
                        value={log}
                        onChange={(e) => setLog(e.target.value)}
                    />
                    
                    {/* 하단 저장 버튼 영역 */}
                    <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end">
                        <button 
                            onClick={() => {
                                alert("상담일지가 최종 저장되었습니다.");
                                onSave();
                            }}
                            className="px-8 py-3 bg-primary-600 hover:bg-primary-700 text-white font-bold rounded-xl shadow-lg transition-all transform hover:scale-105"
                        >
                            저장 및 종료
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};