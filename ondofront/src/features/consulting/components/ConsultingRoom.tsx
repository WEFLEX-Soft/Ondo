import { LocalVideoTrack, RemoteTrackPublication, Room } from "livekit-client";
import VideoComponent from "../components/VideoComponent"; 
import AudioComponent from "../components/AudioComponent";

interface ConsultingRoomProps {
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
    userRole: 'teacher' | 'parent'; 
}

export const ConsultingRoom = ({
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
    userRole
}: ConsultingRoomProps) => {
    
    const isTeacher = userRole === 'teacher';

    return (
        // 전체 컨테이너: 배경색과 패딩 설정
        <div className={`flex flex-col md:flex-row min-h-screen p-4 gap-4 ${isTeacher ? 'bg-orange-50' : 'bg-gray-50'}`}>
            
            {/* 왼쪽: 상담 영상 영역 */}
            <div className="flex-1 flex flex-col bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
                
                {/* 헤더 영역 */}
                <div className="p-6 border-b border-gray-100">
                    <h1 className="text-xl font-bold text-gray-900">AI 상담실</h1>
                    <p className="text-sm text-gray-500 mt-1">
                        {isTeacher 
                            ? <span className="text-primary-600 font-medium">{studentName}</span> 
                            : <span className="text-primary-600 font-medium font-bold">선생님</span>}
                        {isTeacher ? " 학생 학부모님과 상담 진행 중" : "과 상담 진행 중"}
                    </p>
                </div>

                {/* 비디오 그리드: 1:1 대화이므로 2분할 */}
                <div className="flex-1 p-4 grid grid-cols-1 sm:grid-cols-2 gap-4 items-center justify-center bg-gray-900">
                    {/* 내 화면 */}
                    <div className="relative group">
                        <div className="rounded-xl overflow-hidden aspect-video bg-gray-800 border-2 border-transparent group-hover:border-primary-400 transition-all">
                            {localTrack && (
                                <VideoComponent track={localTrack} participantIdentity={participantName} local={true} />
                            )}
                        </div>
                        <div className="absolute bottom-3 left-3 bg-black/50 px-3 py-1 rounded-full text-white text-xs backdrop-blur-sm">
                            교사 (나)
                        </div>
                        {isMuted && (
                            <div className="absolute top-3 right-3 bg-red-500 text-white p-1.5 rounded-full shadow-lg z-50">
                                🔇
                            </div>
                        )}
                    </div>

                    {/* 상대방 화면 */}
                    <div className="relative group">
                        <div className="rounded-xl overflow-hidden aspect-video bg-gray-800 border-2 border-transparent group-hover:border-primary-400 transition-all text-white flex items-center justify-center">
                            {remoteTracks.length > 0 ? (
                                remoteTracks.map((remoteTrack) =>
                                    remoteTrack.trackPublication.kind === "video" ? (
                                        remoteTrack.trackPublication.videoTrack && (
                                            <VideoComponent
                                                key={remoteTrack.trackPublication.trackSid}
                                                track={remoteTrack.trackPublication.videoTrack}
                                                participantIdentity={remoteTrack.participantIdentity}
                                            />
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
                                <p className="text-gray-500 text-sm animate-pulse">상대방을 기다리는 중...</p>
                            )}
                        </div>
                        <div className="absolute bottom-3 left-3 bg-black/50 px-3 py-1 rounded-full text-white text-xs backdrop-blur-sm">
                            {isTeacher ? "학부모" : "선생님"}
                        </div>
                    </div>
                </div>

                {/* 하단 컨트롤 바 */}
                <div className="p-6 bg-white border-t border-gray-100 flex items-center justify-between">
                    <div className="flex gap-3">
                        <button 
                            onClick={onToggleCamera}
                            className={`p-3 rounded-full transition-all ${isCameraOff ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                        >
                            {isCameraOff ? '📹🚫' : '📹'}
                        </button>
                        <button 
                            onClick={onToggleMute}
                            className={`p-3 rounded-full transition-all ${isMuted ? 'bg-red-100 text-red-600' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}
                        >
                            {isMuted ? '🎤🚫' : '🎤'}
                        </button>
                    </div>

                    {isTeacher && (
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 bg-red-50 px-4 py-2 rounded-lg border border-red-100">
                                <span className="w-2 h-2 bg-red-500 rounded-full animate-ping"></span>
                                <span className="text-red-700 font-mono font-bold">{recordingTime}</span>
                            </div>
                        </div>
                    )}

                    <button 
                        onClick={onLeaveRoom}
                        className="px-6 py-2 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700 transition-colors shadow-sm"
                    >
                        상담 종료
                    </button>
                </div>
            </div>

            {/* 오른쪽: 메모 영역 (교사 전용) */}
            {isTeacher && (
                <div className="w-full md:w-80 flex flex-col bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                        📝 상담 메모
                    </h3>
                    <textarea
                        className="flex-1 w-full p-4 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none text-sm text-gray-700 leading-relaxed"
                        value={memo}
                        onChange={(e) => onMemoChange(e.target.value)}
                        placeholder="학부모님의 주요 요청사항이나 관찰 내용을 실시간으로 기록하세요..."
                    />
                    <p className="mt-4 text-[11px] text-gray-400 text-center leading-tight">
                        입력된 내용은 상담 종료 후 <br/> AI 리포트 생성 시 자동으로 반영됩니다.
                    </p>
                </div>
            )}
        </div>
    );
};