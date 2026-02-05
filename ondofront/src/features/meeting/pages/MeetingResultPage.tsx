import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { apiClient } from "@/api/apiClient"; // apiClient를 사용한다고 가정
import { useAuthStore } from "@/stores/authStore";

// API 응답 데이터 타입 정의
interface SttMessage {
    speakerRole: string;
    content: string;
}

interface MeetingContent {
    stt: SttMessage[];
    summary: string;
}

interface MeetingLog {
    log: string;
}

export const MeetingResultPage = () => {
    const { meetingId } = useParams<{ meetingId: string }>(); // URL에서 meetingId 추출
    const { user } = useAuthStore();

    // 본인 역할 판단
    const isTeacher = user?.role === 'teacher';

    // 데이터 상태
    const [content, setContent] = useState<MeetingContent | null>(null);
    const [log, setLog] = useState("");
    
    // 로딩 및 에러 상태
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!meetingId) {
            setError("유효한 상담 ID가 없습니다.");
            setIsLoading(false);
            return;
        }

        const fetchData = async () => {
            try {
                // 여러 API를 동시에 호출
                const [contentResponse, logResponse] = await Promise.all([
                    apiClient.get<MeetingContent>(`/meeting-content/${meetingId}`, { baseURL: '/api' }),
                    apiClient.get<MeetingLog>(`/meeting/log/${meetingId}`, { baseURL: '/api' })
                ]);

                setContent(contentResponse.data);
                setLog(logResponse.data.log || ""); // 기존 로그가 없으면 빈 문자열

            } catch (err) {
                console.error("데이터 로딩 실패:", err);
                setError("상담 데이터를 불러오는 데 실패했습니다. 다시 시도해 주세요.");
                // 개발 단계에서는 더미 데이터로 폴백
                setContent({
                    stt: [ { speakerRole: "TEACHER", content: "더미 데이터: 안녕하세요." }, { speakerRole: "PARENT", content: "네, 안녕하세요." } ],
                    summary: "더미 데이터: 교우 관계에 대한 상담 진행."
                });
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, [meetingId]);

    const handleSave = async () => {
        if (!meetingId) {
            alert("상담 ID가 없어 저장할 수 없습니다.");
            return;
        }
        
        try {
            // 상담일지 저장 (PUT 사용, 없으면 생성, 있으면 수정)
            await apiClient.put(`/meeting/log/${meetingId}`, { log }, { baseURL: '/api' });
            alert("상담일지가 성공적으로 저장되었습니다.");
            // 저장 후 특정 페이지로 이동하는 로직 추가 가능 (예: history.push('/teacher/dashboard'))
        } catch (err) {
            console.error("저장 실패:", err);
            alert("상담일지 저장에 실패했습니다.");
        }
    };

    if (isLoading) {
        return <div className="flex items-center justify-center h-screen">로딩 중...</div>;
    }

    if (error) {
        return <div className="flex items-center justify-center h-screen text-red-500">{error}</div>;
    }

    return (
        <div className="flex h-screen bg-gray-100 p-6 gap-6 font-sans">
            {/* [구역 1] 왼쪽: 상담 전문 (STT) */}
            <div className="w-1/2 bg-white rounded-2xl shadow-md flex flex-col overflow-hidden">
                <div className="p-5 border-b border-gray-100 bg-gray-50">
                    <h2 className="text-xl font-bold text-gray-800">📜 상담 대화 전문 (STT)</h2>
                </div>
                <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-gray-50/50">
                    {content?.stt.map((msg, idx) => {
                        // 본인 메시지인지 판단 (본인이면 오른쪽, 상대방이면 왼쪽)
                        const isMyMessage = isTeacher
                            ? msg.speakerRole === "TEACHER"
                            : msg.speakerRole === "PARENT";
                        return (
                            <div key={idx} className={`flex flex-col ${isMyMessage ? "items-end" : "items-start"}`}>
                                <span className="text-xs text-gray-500 mb-1">{msg.speakerRole === "TEACHER" ? "교사" : "학부모"}</span>
                                <div className={`max-w-[80%] px-4 py-3 rounded-xl text-sm leading-relaxed shadow-sm ${
                                    isMyMessage
                                        ? "bg-primary-50 text-gray-800 rounded-tr-none border border-primary-100"
                                        : "bg-white text-gray-700 rounded-tl-none border border-gray-200"
                                }`}>
                                    {msg.content}
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* 오른쪽: 요약 + 상담일지 */}
            <div className="w-1/2 flex flex-col gap-6">
                
                {/* [구역 2] 오른쪽 상단: AI 요약 */}
                <div className="flex-1 bg-white rounded-2xl shadow-md flex flex-col overflow-hidden">
                    <div className="p-5 border-b border-gray-100 bg-blue-50 flex justify-between items-center">
                        <h2 className="text-xl font-bold text-gray-800">🤖 AI 핵심 요약</h2>
                        <span className="px-3 py-1 bg-blue-100 text-blue-700 text-xs rounded-full font-bold">Auto-Generated</span>
                    </div>
                    <div className="flex-1 p-6 overflow-y-auto">
                        <pre className="whitespace-pre-wrap font-sans text-gray-700 leading-loose text-sm">
                            {content?.summary.trim()}
                        </pre>
                    </div>
                </div>

                {/* [구역 3] 오른쪽 하단: 상담일지 작성 */}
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
                    
                    <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end">
                        <button 
                            onClick={handleSave}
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
