import { useState, useCallback, useEffect} from "react";
import { Room, RoomEvent, RemoteTrack, RemoteTrackPublication, RemoteParticipant, LocalVideoTrack } from "livekit-client";
import { ConsultingRoom } from "../components/ConsultingRoom";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";

type TrackInfo = {
    trackPublication: RemoteTrackPublication;
    participantIdentity: string;
};

// 서버 URL 설정 (상단 고정)
const APPLICATION_SERVER_URL = window.location.hostname === "localhost"
    ? "http://localhost:8080/api"   // 로컬 → localhost:8080
    : `https://${window.location.hostname}/api`;  // 배포 → 도메인/api
const LIVEKIT_URL = window.location.hostname === "localhost"
    ? "ws://localhost:7880/"
    : `wss://${window.location.hostname}/livekit/`;

const ConsultingPage = () => {
    useEffect(() => {
        if (window.location.protocol === 'http:' && window.location.hostname !== 'localhost') {
            window.location.href = `https://${window.location.hostname}${window.location.pathname}`;
        }
    }, []);
    const [room, setRoom] = useState<Room | undefined>(undefined);
    const [localTrack, setLocalTrack] = useState<LocalVideoTrack | undefined>(undefined);
    const [remoteTracks, setRemoteTracks] = useState<TrackInfo[]>([]);
    const [audioStreamTrack, setAudioStreamTrack] = useState<MediaStreamTrack | undefined>(undefined);
    const { isRecording, stopRecording, recordingTime } = useAudioRecorder(audioStreamTrack);
    const [participantName, setParticipantName] = useState<string>(() => {
        // 렌더링될 때 딱 한 번만 실행되어 초기값을 만듭니다.
        const num = Math.floor(Math.random() * 100);
        return `Participant${num}`;
    });
    const [roomName, setRoomName] = useState<string>("");
    const [isMuted, setIsMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);
    const [memo, setMemo] = useState("");
    
    // 실제 서비스에서는 유저 정보에서 role을 가져와야 함 (임시 고정)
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
        const room = new Room();
        setRoom(room);

        room.on(RoomEvent.TrackSubscribed, (_track: RemoteTrack, publication: RemoteTrackPublication, participant: RemoteParticipant) => {
            setRemoteTracks((prev) => [...prev, { trackPublication: publication, participantIdentity: participant.identity }]);
        });

        room.on(RoomEvent.TrackUnsubscribed, (_track: RemoteTrack, publication: RemoteTrackPublication) => {
            setRemoteTracks((prev) => prev.filter((track) => track.trackPublication.trackSid !== publication.trackSid));
        });

        try {
            const token = await getToken("test-room", participantName);
            await room.connect(LIVEKIT_URL, token);
            await room.localParticipant.enableCameraAndMicrophone();
            
            const videoTrack = room.localParticipant.videoTrackPublications.values().next().value?.videoTrack;
            if (videoTrack) setLocalTrack(videoTrack);
            
            const audioTrack = room.localParticipant.audioTrackPublications.values().next().value?.audioTrack;
            if (audioTrack?.mediaStreamTrack) setAudioStreamTrack(audioTrack.mediaStreamTrack);
        } catch (error) {
            console.error("Join Room Error:", error);
            leaveRoom();
        }
    }

    const leaveRoom = async () => {
        if (userRole === "teacher" && isRecording) {
            stopRecording(true, memo);
            await new Promise(resolve => setTimeout(resolve, 800));
        } else if (isRecording) {
            stopRecording(false);
        }

        await room?.disconnect();
        setRoom(undefined);
        setLocalTrack(undefined);
        setRemoteTracks([]);
        setAudioStreamTrack(undefined);
        setMemo("");
    };

    const toggleMute = useCallback(async () => {
        if (!room) return;

        const nextMuted = !isMuted;
        
        try {
            // 1. UI 먼저 반영
            setIsMuted(nextMuted);
            
            // 2. 실제 마이크 제어
            await room.localParticipant.setMicrophoneEnabled(!nextMuted);

            // [수정] 트랙 상태 동기화 (녹음 재시작을 위해 필수)
            if (nextMuted) {
                // 음소거 시: 트랙 상태 비우기 -> useAudioRecorder가 녹음 안전하게 중지함
                setAudioStreamTrack(undefined);
            } else {
                // 음소거 해제 시: 새로 생성된 트랙을 가져와서 상태 업데이트 -> 녹음 재시작됨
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

    return (
        <ConsultingRoom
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

export default ConsultingPage;