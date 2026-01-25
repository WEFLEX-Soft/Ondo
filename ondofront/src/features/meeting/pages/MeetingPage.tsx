import { useState, useCallback, useEffect} from "react";
import { Room, RoomEvent, RemoteTrack, RemoteTrackPublication, RemoteParticipant, LocalVideoTrack } from "livekit-client";
import { MeetingRoom } from "../components/MeetingRoom";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";

type TrackInfo = {
    trackPublication: RemoteTrackPublication;
    participantIdentity: string;
};

// 서버 URL 설정 (상단 고정)
// 우리 백엔드(Spring Boot) 주소, 토큰을 받아오는 용도
const APPLICATION_SERVER_URL = window.location.hostname === "localhost"
    ? "http://localhost:8080/api"
    : `https://${window.location.hostname}/api`;

// 라이브킷 서버 URL 설정(Websocket)
const LIVEKIT_URL = window.location.hostname === "localhost"
    ? "ws://localhost:7880/"
    : `wss://${window.location.hostname}/livekit/`;

const MeetingPage = () => {
    useEffect(() => {
        // 1. 현재 접속 프로토콜이 'http:' 인지 확인
        // 2. 동시에 현재 접속지가 'localhost'(개발 환경)가 아닌지 확인
        if (window.location.protocol === 'http:' && window.location.hostname !== 'localhost') {
            // 3. 위 조건이 모두 맞다면, 주소창의 http를 https로 바꿔서 페이지를 다시 불러옴
            window.location.href = `https://${window.location.hostname}${window.location.pathname}`;
        }
    }, []); // 페이지가 처음 로드될 때 딱 한 번만 실행

    // 1. 화상 채팅 핵심 객체들
    const [room, setRoom] = useState<Room | undefined>(undefined);
    const [localTrack, setLocalTrack] = useState<LocalVideoTrack | undefined>(undefined);
    const [remoteTracks, setRemoteTracks] = useState<TrackInfo[]>([]);

    // 2. 오디오 녹음 관련(커스텀 훅 사용)
    const [audioStreamTrack, setAudioStreamTrack] = useState<MediaStreamTrack | undefined>(undefined);
    const { isRecording, stopRecording, recordingTime } = useAudioRecorder(audioStreamTrack);
    
    // 3. 사용자 및 방 정보
    const [participantName, setParticipantName] = useState<string>(() => {
        const num = Math.floor(Math.random() * 100);
        return `Participant${num}`;
    });
    const [roomName, setRoomName] = useState<string>("");

    // 4. 미디어 제어
    const [isMuted, setIsMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);

    // 5. 상담 메모
    const [memo, setMemo] = useState("");
    
    // [상태] 상담 종료 안내 화면 표시 여부
    const [showTerminationScreen, setShowTerminationScreen] = useState(false);
    
    const userRole: 'teacher' | 'parent' = "teacher";

    async function getToken(roomName: string, participantName: string) {
        const response = await fetch(`${APPLICATION_SERVER_URL}/token`, { 
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ roomName, participantName })
        });
        const data = await response.json();
        return data.token;
    }

    async function joinRoom() {
        if (!roomName) return alert("상담방 이름을 입력해주세요.");

        const room = new Room();
        setRoom(room);

        room.on(RoomEvent.TrackSubscribed, (_track: RemoteTrack, publication: RemoteTrackPublication, participant: RemoteParticipant) => {
            setRemoteTracks((prev) => [...prev, { trackPublication: publication, participantIdentity: participant.identity }]);
        });

        room.on(RoomEvent.TrackUnsubscribed, (_track: RemoteTrack, publication: RemoteTrackPublication) => {
            setRemoteTracks((prev) => prev.filter((track) => track.trackPublication.trackSid !== publication.trackSid));
        });

        try {
            const token = await getToken(roomName, participantName);
            await room.connect(LIVEKIT_URL, token);
            await room.localParticipant.enableCameraAndMicrophone();
            const videoTrack = room.localParticipant.videoTrackPublications.values().next().value?.videoTrack;
            if (videoTrack) setLocalTrack(videoTrack);
            const audioTrack = room.localParticipant.audioTrackPublications.values().next().value?.audioTrack;
            if (audioTrack?.mediaStreamTrack) setAudioStreamTrack(audioTrack.mediaStreamTrack);
        } catch (error) {
            console.error("Join Room Error:", error);
            alert("상담실 접속에 실패했습니다.");
            // 에러 발생 시 상태 초기화
            await room?.disconnect();
            setRoom(undefined);
        }
    }

    // 상담 종료 처리
    const leaveRoom = async () => {
        // 선생님이고, 녹음 중일 경우, 녹음 중지 및 파일 업로드 트리거
        if (userRole === "teacher" && isRecording) {
            stopRecording(true, memo);
        }

        // LiveKit 서버와 웹소켓 연결 끊기 (가장 중요)
        await room?.disconnect();              
        
        // 모든 상태 초기화
        setRoom(undefined);
        setLocalTrack(undefined);
        setRemoteTracks([]);
        setAudioStreamTrack(undefined);
        setMemo("");

        // 상담 종료 안내 화면 표시
        setShowTerminationScreen(true);
    };

    // 마이크 음소거/해제 토글
    const toggleMute = useCallback(async () => {
        if (!room) return;
        const nextMuted = !isMuted;
        try {
            setIsMuted(nextMuted);
            await room.localParticipant.setMicrophoneEnabled(!nextMuted);

            if (nextMuted) {
                setAudioStreamTrack(undefined);
            } else {
                const audioTrack = room.localParticipant.audioTrackPublications.values().next().value?.audioTrack;
                if (audioTrack?.mediaStreamTrack) {
                    setAudioStreamTrack(audioTrack.mediaStreamTrack);
                }
            }
        } catch (error) {
            console.error("음소거 전환 실패:", error);
            setIsMuted(isMuted);
        }
    }, [room, isMuted]);

    const toggleCamera = useCallback(() => {
        room?.localParticipant.setCameraEnabled(isCameraOff);
        setIsCameraOff(!isCameraOff);
    }, [room, isCameraOff]);


    // 상담 종료 안내 화면
    if (showTerminationScreen) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
                <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg border border-gray-100 text-center">
                    <h2 className="text-2xl font-bold text-gray-800 mb-4">상담 종료</h2>
                    <p className="text-gray-600 mb-6">상담이 정상적으로 종료되었습니다.</p>
                    <button 
                        onClick={() => setShowTerminationScreen(false)}
                        className="w-full py-3 bg-primary-600 text-white rounded-lg font-bold hover:bg-primary-700 transition-colors"
                    >
                        확인
                    </button>
                </div>
            </div>
        );
    }

    // 입장 전 대기 화면
    if (!room) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
                <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
                    <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">상담실 입장</h2>
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">참여자 이름</label>
                            <input 
                                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" 
                                value={participantName} onChange={(e) => setParticipantName(e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">상담방 이름 (학생명)</label>
                            <input 
                                className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" 
                                value={roomName} onChange={(e) => setRoomName(e.target.value)}
                                placeholder="예: 김철수"
                            />
                        </div>
                        <button 
                            onClick={joinRoom}
                            className="w-full py-3 bg-primary-600 text-white rounded-lg font-bold hover:bg-primary-700 transition-colors"
                        >
                            상담 시작하기
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // 상담 진행 화면
    return (
        <MeetingRoom
            room={room}
            localTrack={localTrack}
            remoteTracks={remoteTracks}
            participantName={participantName}
            studentName={roomName}
            isCameraOff={isCameraOff}
            isMuted={isMuted}
            recordingTime={recordingTime}
            memo={memo}
            userRole={userRole}
            onToggleCamera={toggleCamera}
            onToggleMute={toggleMute}
            onLeaveRoom={leaveRoom}
            onMemoChange={setMemo}
        />
    );
};

export default MeetingPage;