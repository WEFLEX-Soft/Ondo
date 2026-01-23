import { useState, useCallback, useEffect} from "react";
import { Room, RoomEvent, RemoteTrack, RemoteTrackPublication, RemoteParticipant, LocalVideoTrack } from "livekit-client";
import { ConsultingRoom } from "../components/ConsultingRoom";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";
// [필수] 방금 만든 결과 페이지 컴포넌트 import
import { ConsultingResultPage } from "./ConsultingResultPage";

type TrackInfo = {
    trackPublication: RemoteTrackPublication;
    participantIdentity: string;
};

// 서버 URL 설정 (상단 고정)
const API_BASE_URL = import.meta.env.VITE_API_URL || window.location.origin;
const APPLICATION_SERVER_URL = window.location.hostname === "localhost"
    ? "http://localhost:8080/api"
    : `https://${window.location.hostname}/api`;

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
        const num = Math.floor(Math.random() * 100);
        return `Participant${num}`;
    });
    const [roomName, setRoomName] = useState<string>("");
    const [isMuted, setIsMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);
    const [memo, setMemo] = useState("");
    
    // [상태] 상담 종료 후 결과 페이지 표시 여부
    const [showResultPage, setShowResultPage] = useState(false);
    
    // 실제 서비스에서는 유저 정보에서 role을 가져와야 함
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
        // [수정] 방 이름 입력 필수 체크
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
            // [수정] 하드코딩된 "test-room" 제거 -> 사용자 입력 roomName 사용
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
            leaveRoom(); // 에러 시 퇴장 처리
        }
    }

    // [수정] 상담 종료 버튼 클릭 시 실행
    const leaveRoom = async () => {
        if (userRole === "teacher" && isRecording) {
            // 교사이고 녹음 중이면 -> 녹음 중지 후 결과 페이지로 이동
            stopRecording(true, memo);
            setShowResultPage(true); 
        } else {
            // 그 외에는 바로 완전 퇴장
            finalExit();
        }
    };

    // [추가] 진짜 퇴장 및 초기화 (결과 페이지에서 '저장' 누를 때 실행)
    const finalExit = async () => {
        if (isRecording) stopRecording(false);
        await room?.disconnect();
        
        // 모든 상태 초기화
        setRoom(undefined);
        setLocalTrack(undefined);
        setRemoteTracks([]);
        setAudioStreamTrack(undefined);
        setMemo("");
        setShowResultPage(false); // 결과 페이지 닫기
    };

    const toggleMute = useCallback(async () => {
        if (!room) return;
        const nextMuted = !isMuted;
        try {
            setIsMuted(nextMuted);
            await room.localParticipant.setMicrophoneEnabled(!nextMuted);

            // 음소거 시 트랙 동기화 (녹음 재시작 문제 해결)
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


    // [추가] 1. 결과 페이지 렌더링 (최우선 순위)
    if (showResultPage) {
        return (
            <ConsultingResultPage 
                onSave={finalExit} 
                initialMemo={memo} 
            />
        );
    }

    // [기존] 2. 입장 전 대기 화면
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

    // [기존] 3. 상담 진행 화면 (ConsultingRoom)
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
            onLeaveRoom={leaveRoom} // 수정된 leaveRoom 전달
            onMemoChange={setMemo}
        />
    );
};

export default ConsultingPage;