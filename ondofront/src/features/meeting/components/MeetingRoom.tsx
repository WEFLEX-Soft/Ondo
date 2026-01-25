import { LocalVideoTrack, RemoteTrackPublication, Room } from "livekit-client";
import VideoComponent from "../components/VideoComponent"; 
import AudioComponent from "../components/AudioComponent";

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
    userRole: 'teacher' | 'parent'; 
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
    userRole
}: MeetingRoomProps) => {
    
    const isTeacher = userRole === 'teacher';

    return (
        <div className={`flex flex-col md:flex-row min-h-screen p-4 gap-4 ${isTeacher ? 'bg-orange-50' : 'bg-gray-50'}`}>
            
            {/* 왼쪽: 상담 영상 영역 */}
            <div className={`flex-1 flex flex-col bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden ${!isTeacher ? 'h-[calc(100vh-2rem)]' : ''}`}>
                
                {/* 헤더 영역 */}
                <div className="p-4 border-b border-gray-100 flex justify-between items-center bg-white z-10">
                    <div>
                        <h1 className="text-lg font-bold text-gray-900">AI 상담실</h1>
                        <p className="text-xs text-gray-500">
                            {isTeacher 
                                ? <span className="text-primary-600 font-medium">{studentName} 학생</span> 
                                : <span className="text-primary-600 font-medium font-bold">선생님</span>}
                            과의 상담
                        </p>
                    </div>
                </div>

                {/* [수정 핵심] 비디오 영역: PIP(Picture-In-Picture) 레이아웃 적용 */}
                <div className="flex-1 relative bg-gray-900 overflow-hidden">
                    
                    {/* 1. 상대방 화면 (배경 전체) */}
                    <div className="absolute inset-0 w-full h-full flex items-center justify-center">
                        {remoteTracks.length > 0 ? (
                            remoteTracks.map((remoteTrack) =>
                                remoteTrack.trackPublication.kind === "video" ? (
                                    remoteTrack.trackPublication.videoTrack && (
                                        // 전체 화면 채우기
                                        <div key={remoteTrack.trackPublication.trackSid} className="w-full h-full [&>video]:w-full [&>video]:h-full [&>video]:object-cover">
                                            <VideoComponent
                                                track={remoteTrack.trackPublication.videoTrack}
                                                participantIdentity={remoteTrack.participantIdentity}
                                            />
                                        </div>
                                    )
                                ) : (
                                    // 오디오 트랙 처리
                                    remoteTrack.trackPublication.audioTrack && (
                                        <AudioComponent
                                            key={remoteTrack.trackPublication.trackSid}
                                            track={remoteTrack.trackPublication.audioTrack}
                                        />
                                    )
                                )
                            )
                        ) : (
                            // 대기 화면
                            <div className="flex flex-col items-center justify-center text-gray-400 animate-pulse">
                                <div className="text-6xl mb-4">⏳</div>
                                <p className="text-lg font-medium">상대방의 입장을 기다리고 있습니다...</p>
                            </div>
                        )}
                        
                        {/* 상대방 이름 라벨 (좌측 하단) */}
                        {remoteTracks.length > 0 && (
                            <div className="absolute bottom-6 left-6 bg-black/60 px-4 py-2 rounded-full text-white text-sm backdrop-blur-sm z-10">
                                {isTeacher ? "학부모님" : "선생님"}
                            </div>
                        )}
                    </div>

                    {/* 2. 내 화면 (오른쪽 상단 오버레이) */}
                    {/* z-index(z-20)를 주어 상대방 화면 위에 뜨도록 설정 */}
                    <div className="absolute top-4 right-4 w-64 aspect-video bg-gray-800 rounded-xl overflow-hidden border-2 border-white/20 shadow-2xl z-20 group hover:scale-105 transition-transform duration-300">
                        {localTrack ? (
                            <div className="w-full h-full [&>video]:w-full [&>video]:h-full [&>video]:object-cover">
                                <VideoComponent track={localTrack} participantIdentity={participantName} local={true} />
                            </div>
                        ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gray-700 text-white text-xs">
                                카메라 꺼짐
                            </div>
                        )}
                        
                        {/* 내 이름 라벨 */}
                        <div className="absolute bottom-2 left-2 bg-black/60 px-2 py-1 rounded-md text-white text-[10px] backdrop-blur-sm">
                            나
                        </div>

                        {/* 음소거 상태 아이콘 */}
                        {isMuted && (
                            <div className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full shadow-lg">
                                🔇
                            </div>
                        )}
                    </div>
                </div>

                {/* 하단 컨트롤 바 */}
                <div className="p-4 bg-white border-t border-gray-100 flex items-center justify-between z-10">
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

            {/* 오른쪽: 메모 영역 (교사 전용) - 높이 맞춤 */}
            {isTeacher && (
                <div className="hidden md:flex w-80 flex-col bg-white rounded-2xl shadow-sm border border-gray-200 p-6 h-[calc(100vh-2rem)]">
                    <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                        📝 상담 메모
                    </h3>
                    <textarea
                        className="flex-1 w-full p-4 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none resize-none text-sm text-gray-700 leading-relaxed"
                        value={memo}
                        onChange={(e) => onMemoChange(e.target.value)}
                        placeholder="기록할 내용을 입력하세요..."
                    />
                </div>
            )}
        </div>
    );
};