import { LocalVideoTrack, RemoteTrackPublication, Room } from "livekit-client";
import { useState } from "react";
import { ChevronDown, ChevronUp, User, Calendar, MessageCircle, FileText, Sparkles, Check, ClipboardList } from "lucide-react";
import VideoComponent from "../components/VideoComponent";
import AudioComponent from "../components/AudioComponent";

// 이전 상담 기록 타입
interface PreviousMeeting {
    id: number;
    date: string;
    category: string;
    summary: string;
}

// 자기소개서 항목 타입
interface IntroItem {
    id: number;
    question: string;
    answer: string;
    checked: boolean;
}

// 학생 기본정보 타입
interface StudentInfo {
    name: string;
    studentNumber: number;
    birth?: string;
    phone?: string;
    allergy?: string;
}

// 관찰일지 타입
interface ObservationLog {
    obsLogId: number;
    content: string;
    observationDate: string;
    category: string;
}

// 카테고리 한글 변환
const CATEGORY_LABELS: Record<string, string> = {
    STUDY: '학습태도',
    LIFE: '생활습관',
    RELATIONSHIP: '교우관계',
    HEALTH: '건강상태',
    INCIDENT: '사건사고',
    NONE: '기타',
};

interface MeetingRoomProps {
    room: Room;
    localTrack: LocalVideoTrack | undefined;
    remoteTracks: Array<{ trackPublication: RemoteTrackPublication; participantIdentity: string }>;
    participantName: string;
    studentName: string;
    isCameraOff: boolean;
    isMuted: boolean;
    recordingTime: string;
    memo: string;
    onToggleCamera: () => void;
    onToggleMute: () => void;
    onLeaveRoom: () => void;
    onMemoChange: (text: string) => void;
    userRole: 'teacher' | 'parent' | 'student';
    // 새로운 props (선택적)
    studentInfo?: StudentInfo;
    previousMeetings?: PreviousMeeting[];
    introItems?: IntroItem[];
    aiRecommendations?: string[];
    observationLogs?: ObservationLog[];
    onIntroItemCheck?: (id: number, checked: boolean) => void;
}

export const MeetingRoom = ({
    localTrack,
    remoteTracks,
    participantName,
    studentName,
    isCameraOff,
    isMuted,
    recordingTime,
    memo,
    onToggleCamera,
    onToggleMute,
    onLeaveRoom,
    onMemoChange,
    userRole,
    studentInfo,
    previousMeetings = [],
    introItems = [],
    aiRecommendations = [],
    observationLogs = [],
    onIntroItemCheck
}: MeetingRoomProps) => {

    console.log("MeetingRoom render - localTrack:", localTrack);
    console.log("MeetingRoom render - isCameraOff:", isCameraOff);
    console.log("MeetingRoom render - userRole:", userRole);

    const isTeacher = userRole === 'teacher';

    // 아코디언 상태
    const [openSections, setOpenSections] = useState<{ [key: string]: boolean }>({
        meetings: false,
        observation: true,
        intro: false,
        ai: true
    });

    const toggleSection = (section: string) => {
        setOpenSections(prev => ({ ...prev, [section]: !prev[section] }));
    };

    // 체크박스 로컬 상태 (props로 관리 안 할 경우)
    const [localChecked, setLocalChecked] = useState<{ [key: number]: boolean }>({});

    const handleCheck = (id: number) => {
        if (onIntroItemCheck) {
            const currentChecked = introItems.find(i => i.id === id)?.checked ?? false;
            onIntroItemCheck(id, !currentChecked);
        } else {
            setLocalChecked(prev => ({ ...prev, [id]: !prev[id] }));
        }
    };

    const isChecked = (item: IntroItem) => {
        if (onIntroItemCheck) return item.checked;
        return localChecked[item.id] ?? false;
    };

    return (
        <div className="flex flex-col md:flex-row h-full gap-4 py-4">

            {/* 왼쪽: 영상 + 메모 영역 */}
            <div className="flex-1 flex flex-col gap-4 min-w-0">
                {/* 영상 영역 */}
                <div className="flex-1 flex flex-col bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">

                    {/* 헤더 영역 */}
                    <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white z-10 shrink-0">
                        <div>
                            <h1 className="text-lg font-bold text-gray-900">AI 상담실</h1>
                            <p className="text-xs text-gray-500">
                                {isTeacher
                                    ? <span className="text-primary-600 font-medium">{studentName} 학생</span>
                                    : <span className="text-primary-600 font-medium font-bold">선생님</span>}
                                과의 상담
                            </p>
                        </div>
                        {isTeacher && (
                            <div className="flex items-center gap-2 bg-red-50 px-4 py-2 rounded-lg border border-red-100">
                                <span className="w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
                                <span className="text-red-700 font-mono font-bold">{recordingTime}</span>
                            </div>
                        )}
                    </div>

                    {/* 비디오 영역 (16:9 비율) */}
                    <div className="relative bg-gray-900 overflow-hidden aspect-video">

                        {/* 1. 상대방 화면 (배경 전체) */}
                        <div className="absolute inset-0 w-full h-full flex items-center justify-center">
                            {remoteTracks.length > 0 ? (
                                remoteTracks.map((remoteTrack) =>
                                    remoteTrack.trackPublication.kind === "video" ? (
                                        remoteTrack.trackPublication.videoTrack && (
                                            <div key={remoteTrack.trackPublication.trackSid} className="w-full h-full [&>video]:w-full [&>video]:h-full [&>video]:object-cover">
                                                <VideoComponent
                                                    track={remoteTrack.trackPublication.videoTrack}
                                                    participantIdentity={remoteTrack.participantIdentity}
                                                />
                                            </div>
                                        )
                                    ) : (
                                        remoteTrack.trackPublication.audioTrack && (
                                            <AudioComponent
                                                key={remoteTrack.trackPublication.trackSid}
                                                track={remoteTrack.trackPublication.audioTrack}
                                            />
                                        )
                                    )
                                )
                            ) : (
                                <div className="flex flex-col items-center justify-center text-gray-400 animate-pulse">
                                    <div className="text-6xl mb-4">⏳</div>
                                    <p className="text-lg font-medium">상대방의 입장을 기다리고 있습니다...</p>
                                </div>
                            )}

                            {remoteTracks.length > 0 && (
                                <div className="absolute bottom-6 left-6 bg-black/60 px-4 py-2 rounded-full text-white text-sm backdrop-blur-sm z-10">
                                    {isTeacher ? "학부모님" : "선생님"}
                                </div>
                            )}
                        </div>

                        {/* 2. 내 화면 (오른쪽 상단 오버레이) */}
                        <div className="absolute top-4 right-4 w-48 aspect-video bg-gray-800 rounded-xl overflow-hidden border-2 border-white/20 shadow-2xl z-20 group hover:scale-105 transition-transform duration-300">
                            {localTrack && !isCameraOff ? (
                                <div className="w-full h-full [&>video]:w-full [&>video]:h-full [&>video]:object-cover">
                                    <VideoComponent track={localTrack} participantIdentity={participantName} local={true} />
                                </div>
                            ) : (
                                <div className="w-full h-full flex items-center justify-center bg-gray-700 text-white text-xs">
                                    카메라 꺼짐
                                </div>
                            )}

                            <div className="absolute bottom-2 left-2 bg-black/60 px-2 py-1 rounded-md text-white text-[10px] backdrop-blur-sm">
                                나
                            </div>

                            {isMuted && (
                                <div className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full shadow-lg">
                                    🔇
                                </div>
                            )}
                        </div>
                    </div>

                    {/* 하단 컨트롤 바 */}
                    <div className="p-3 bg-white border-t border-gray-100 flex items-center justify-between z-10 shrink-0">
                        <div className="flex gap-3">
                            <button
                                onClick={onToggleCamera}
                                className={`p-3 rounded-full transition-all ${isCameraOff ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                                title="카메라 켜기/끄기"
                            >
                                {isCameraOff ? '📹🚫' : '📹'}
                            </button>
                            <button
                                onClick={onToggleMute}
                                className={`p-3 rounded-full transition-all ${isMuted ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                                title="마이크 켜기/끄기"
                            >
                                {isMuted ? '🎤🚫' : '🎤'}
                            </button>
                        </div>

                        {userRole !== 'parent' && (
                            <button
                                onClick={onLeaveRoom}
                                className="px-6 py-2 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 transition-colors shadow-sm"
                            >
                                상담 종료
                            </button>
                        )}
                    </div>
                </div>

                {/* 메모 영역 (영상 아래) - 교사 전용 */}
                {isTeacher && (
                    <div className="h-40 bg-white rounded-2xl shadow-sm border border-gray-200 p-4 flex flex-col shrink-0">
                        <h3 className="text-sm font-bold text-gray-900 mb-2 flex items-center gap-2 shrink-0">
                            <FileText size={16} className="text-orange-500" /> 상담 메모
                        </h3>
                        <textarea
                            className="flex-1 w-full p-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none text-sm text-gray-700 leading-relaxed"
                            value={memo}
                            onChange={(e) => onMemoChange(e.target.value)}
                            placeholder="기록할 내용을 입력하세요..."
                        />
                    </div>
                )}
            </div>

            {/* 오른쪽: 학생 정보 패널 (교사 전용) */}
            {isTeacher && (
                <div className="hidden md:flex w-80 flex-col gap-3 overflow-y-auto shrink-0">

                    {/* 학생 기본정보 카드 */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4">
                        <div className="flex items-center gap-3 mb-3">
                            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center">
                                <User size={24} className="text-orange-600" />
                            </div>
                            <div>
                                <h3 className="font-bold text-gray-900">{studentInfo?.name || studentName}</h3>
                                <p className="text-xs text-gray-500">
                                    {studentInfo?.studentNumber ? `${studentInfo.studentNumber}번` : ''}
                                    {studentInfo?.birth ? ` · ${studentInfo.birth}` : ''}
                                </p>
                            </div>
                        </div>
                        {(studentInfo?.phone || studentInfo?.allergy) && (
                            <div className="space-y-1 text-xs">
                                {studentInfo?.phone && (
                                    <p className="text-gray-600"><span className="font-medium text-gray-700">연락처:</span> {studentInfo.phone}</p>
                                )}
                                {studentInfo?.allergy && (
                                    <p className="text-red-600"><span className="font-medium">알레르기:</span> {studentInfo.allergy}</p>
                                )}
                            </div>
                        )}
                    </div>

                    {/* 이전 상담 기록 (아코디언) */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                        <button
                            onClick={() => toggleSection('meetings')}
                            className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
                        >
                            <span className="font-bold text-gray-900 flex items-center gap-2 text-sm">
                                <Calendar size={16} className="text-blue-500" /> 이전 상담 기록
                                <span className="text-xs text-gray-400 font-normal">({previousMeetings.length})</span>
                            </span>
                            {openSections.meetings ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </button>
                        {openSections.meetings && (
                            <div className="px-4 pb-4 space-y-2 max-h-48 overflow-y-auto">
                                {previousMeetings.length === 0 ? (
                                    <p className="text-xs text-gray-400 text-center py-2">이전 상담 기록이 없습니다.</p>
                                ) : (
                                    previousMeetings.map((meeting) => (
                                        <div key={meeting.id} className="bg-gray-50 rounded-lg p-3 border border-gray-100">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-[10px] text-gray-500">{meeting.date}</span>
                                                <span className="text-[10px] font-medium text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">{meeting.category}</span>
                                            </div>
                                            <p className="text-xs text-gray-700 line-clamp-2">{meeting.summary}</p>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>

                    {/* 관찰일지 (아코디언) */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                        <button
                            onClick={() => toggleSection('observation')}
                            className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
                        >
                            <span className="font-bold text-gray-900 flex items-center gap-2 text-sm">
                                <ClipboardList size={16} className="text-teal-500" /> 관찰일지
                                <span className="text-xs text-gray-400 font-normal">({observationLogs.length})</span>
                            </span>
                            {openSections.observation ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </button>
                        {openSections.observation && (
                            <div className="px-4 pb-4 space-y-2 max-h-48 overflow-y-auto">
                                {observationLogs.length === 0 ? (
                                    <p className="text-xs text-gray-400 text-center py-2">관찰일지가 없습니다.</p>
                                ) : (
                                    observationLogs.map((log) => (
                                        <div key={log.obsLogId} className="bg-teal-50 rounded-lg p-3 border border-teal-100">
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-[10px] text-gray-500">{log.observationDate}</span>
                                                <span className="text-[10px] font-medium text-teal-600 bg-teal-100 px-1.5 py-0.5 rounded">
                                                    {CATEGORY_LABELS[log.category] || log.category}
                                                </span>
                                            </div>
                                            <p className="text-xs text-gray-700 line-clamp-3">{log.content}</p>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>

                    {/* 자기소개서 (체크박스) */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                        <button
                            onClick={() => toggleSection('intro')}
                            className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
                        >
                            <span className="font-bold text-gray-900 flex items-center gap-2 text-sm">
                                <MessageCircle size={16} className="text-green-500" /> 자기소개서
                            </span>
                            {openSections.intro ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </button>
                        {openSections.intro && (
                            <div className="px-4 pb-4 space-y-2 max-h-60 overflow-y-auto">
                                {introItems.length === 0 ? (
                                    <p className="text-xs text-gray-400 text-center py-2">자기소개서 항목이 없습니다.</p>
                                ) : (
                                    introItems.map((item) => (
                                        <label
                                            key={item.id}
                                            className={`block bg-gray-50 rounded-lg p-3 border cursor-pointer transition-all ${
                                                isChecked(item) ? 'border-green-300 bg-green-50' : 'border-gray-100 hover:border-gray-200'
                                            }`}
                                        >
                                            <div className="flex items-start gap-2">
                                                <div className={`w-5 h-5 rounded border-2 flex items-center justify-center mt-0.5 shrink-0 transition-colors ${
                                                    isChecked(item) ? 'bg-green-500 border-green-500' : 'border-gray-300'
                                                }`}>
                                                    {isChecked(item) && <Check size={12} className="text-white" />}
                                                </div>
                                                <input
                                                    type="checkbox"
                                                    checked={isChecked(item)}
                                                    onChange={() => handleCheck(item.id)}
                                                    className="hidden"
                                                />
                                                <div className="flex-1 min-w-0">
                                                    <p className="text-[10px] font-medium text-gray-500 mb-0.5">{item.question}</p>
                                                    <p className={`text-xs ${isChecked(item) ? 'text-green-700' : 'text-gray-700'}`}>{item.answer}</p>
                                                </div>
                                            </div>
                                        </label>
                                    ))
                                )}
                            </div>
                        )}
                    </div>

                    {/* AI 추천 상담 포인트 */}
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                        <button
                            onClick={() => toggleSection('ai')}
                            className="w-full p-4 flex items-center justify-between text-left hover:bg-gray-50 transition-colors"
                        >
                            <span className="font-bold text-gray-900 flex items-center gap-2 text-sm">
                                <Sparkles size={16} className="text-purple-500" /> AI 추천 상담 포인트
                            </span>
                            {openSections.ai ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                        </button>
                        {openSections.ai && (
                            <div className="px-4 pb-4 space-y-2">
                                {aiRecommendations.length === 0 ? (
                                    <p className="text-xs text-gray-400 text-center py-2">AI 추천 포인트가 없습니다.</p>
                                ) : (
                                    aiRecommendations.map((rec, idx) => (
                                        <div key={idx} className="bg-purple-50 rounded-lg p-3 border border-purple-100">
                                            <p className="text-xs text-purple-800 flex items-start gap-2">
                                                <span className="text-purple-500 shrink-0">💡</span>
                                                {rec}
                                            </p>
                                        </div>
                                    ))
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};
