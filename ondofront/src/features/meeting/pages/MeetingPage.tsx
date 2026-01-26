import { useState, useCallback, useEffect} from "react";
import { useSearchParams } from "react-router-dom";
import { Room, RoomEvent, RemoteTrack, RemoteTrackPublication, RemoteParticipant, LocalVideoTrack } from "livekit-client";
import { MeetingRoom } from "../components/MeetingRoom";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";
import { useAuthStore } from "@/stores/authStore"; // 1. authStore 가져오기
import { apiClient } from "@/api/apiClient";

type TrackInfo = {
    trackPublication: RemoteTrackPublication;
    participantIdentity: string;
};

interface Classroom {
    classroomId: number;
    school: string;
    grade: number;
    classNum: number;
}

// 라이브킷 서버 URL 설정(Websocket)
const LIVEKIT_URL = window.location.hostname === "localhost"
    ? "ws://localhost:7880/"
    : `wss://${window.location.hostname}/livekit/`;

const MeetingPage = () => {
    // URL 파라미터에서 classroomId 가져오기
    const [searchParams] = useSearchParams();
    const urlClassroomId = searchParams.get('classroomId');

    // 2. 스토어에서 로그인한 사용자 정보 가져오기
    const { user } = useAuthStore();

    // 반 정보 상태
    const [classrooms, setClassrooms] = useState<Classroom[]>([]);
    const [selectedClassroomId, setSelectedClassroomId] = useState<string>(urlClassroomId || "");

    useEffect(() => {
        if (window.location.protocol === 'http:' && window.location.hostname !== 'localhost') {
            window.location.href = `https://${window.location.hostname}${window.location.pathname}`;
        }
    }, []);

    // 반 목록 가져오기
    useEffect(() => {
        const fetchClassrooms = async () => {
            try {
                const response = await apiClient.get('/api/v1/classrooms');
                const classroomList = response.data?.data?.classrooms || [];
                setClassrooms(classroomList);

                // URL에서 classroomId가 없고, 반 목록이 있으면 첫 번째 반 선택
                if (!urlClassroomId && classroomList.length > 0) {
                    setSelectedClassroomId(classroomList[0].classroomId.toString());
                }
            } catch (error) {
                console.error("반 목록 조회 실패:", error);
            }
        };
        fetchClassrooms();
    }, [urlClassroomId]);

    // 1. 화상 채팅 핵심 객체들
    const [room, setRoom] = useState<Room | undefined>(undefined);
    const [localTrack, setLocalTrack] = useState<LocalVideoTrack | undefined>(undefined);
    const [remoteTracks, setRemoteTracks] = useState<TrackInfo[]>([]);

    // 2. 오디오 녹음 관련(커스텀 훅 사용)
    const [audioStreamTrack, setAudioStreamTrack] = useState<MediaStreamTrack | undefined>(undefined);
    const { isRecording, stopRecording, recordingTime } = useAudioRecorder(audioStreamTrack);
    
    // 3. 사용자 및 방 정보
    // 하드코딩된 이름 대신, 로그인한 사용자 이름(user.name)을 사용
    const participantName = user?.name || 'Unknown User';
    const [roomName, setRoomName] = useState<string>("");

    // 4. 미디어 제어
    const [isMuted, setIsMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);

    // 5. 상담 메모
    const [memo, setMemo] = useState("");
    
    // [상태] 상담 종료 안내 화면 표시 여부
    const [showTerminationScreen, setShowTerminationScreen] = useState(false);
    
    // 하드코딩된 역할 대신, 로그인한 사용자 역할(user.role)을 사용
    const userRole = user?.role;


    async function getToken(studentId: string) {
        if (!selectedClassroomId) {
            throw new Error("반을 선택해주세요.");
        }
        const response = await apiClient.post(`/api/v1/meeting/token`, {
            studentId: Number(studentId),
            classroomId: Number(selectedClassroomId)
        });
        return response.data.token;
    }

    async function joinRoom() {
        if (!roomName) return alert("상담방 이름을 입력해주세요.");
        if (!user) return alert("로그인 정보가 없습니다. 다시 로그인해주세요.");

        const room = new Room();
        setRoom(room);

        room.on(RoomEvent.TrackSubscribed, (_track: RemoteTrack, publication: RemoteTrackPublication, participant: RemoteParticipant) => {
            setRemoteTracks((prev) => [...prev, { trackPublication: publication, participantIdentity: participant.identity }]);
        });

        room.on(RoomEvent.TrackUnsubscribed, (_track: RemoteTrack, publication: RemoteTrackPublication) => {
            setRemoteTracks((prev) => prev.filter((track) => track.trackPublication.trackSid !== publication.trackSid));
        });

        try {
            const token = await getToken(roomName);
            await room.connect(LIVEKIT_URL, token);
            await room.localParticipant.enableCameraAndMicrophone();
            const videoTrack = room.localParticipant.videoTrackPublications.values().next().value?.videoTrack;
            if (videoTrack) setLocalTrack(videoTrack);
            const audioTrack = room.localParticipant.audioTrackPublications.values().next().value?.audioTrack;
            if (audioTrack?.mediaStreamTrack) setAudioStreamTrack(audioTrack.mediaStreamTrack);
        } catch (error) {
            console.error("Join Room Error:", error);
            alert("상담실 접속에 실패했습니다.");
            await room?.disconnect();
            setRoom(undefined);
        }
    }

    // 상담 종료 처리
    const leaveRoom = async () => {
        if (userRole === "teacher" && isRecording) {
            stopRecording(true, memo);
        }

        await room?.disconnect();              
        
        setRoom(undefined);
        setLocalTrack(undefined);
        setRemoteTracks([]);
        setAudioStreamTrack(undefined);
        setMemo("");

        setShowTerminationScreen(true);
    };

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

    // 사용자 정보가 로딩 중이거나 없을 경우
    if (!user || !user.role) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <p>사용자 정보를 불러오는 중입니다...</p>
            </div>
        );
    }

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
                            {/* 참여자 이름은 이제 수정 불가 */}
                            <input 
                                className="w-full p-3 border border-gray-200 rounded-lg bg-gray-100 cursor-not-allowed" 
                                value={participantName} 
                                readOnly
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
            userRole={user.role}
            onToggleCamera={toggleCamera}
            onToggleMute={toggleMute}
            onLeaveRoom={leaveRoom}
            onMemoChange={setMemo}
        />
    );
};

export default MeetingPage;