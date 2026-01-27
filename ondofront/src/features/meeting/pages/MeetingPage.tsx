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

// 반 정보 타입 (백엔드 ClassroomSummaryResponse와 일치)
interface Classroom {
    id: number;
    name: string;
    year: number;
    description: string;
    teacher: {
        id: number;
        username: string;
    };
    myRole: string;
}

// 학생 정보 타입 (백엔드 StudentSummaryResponse와 일치)
interface Student {
    studentId: number;
    name: string;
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

    // 학생 목록 상태
    const [students, setStudents] = useState<Student[]>([]);
    const [selectedStudentId, setSelectedStudentId] = useState<string>("");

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
                    setSelectedClassroomId(classroomList[0].id.toString());
                }
            } catch (error) {
                console.error("반 목록 조회 실패:", error);
            }
        };
        fetchClassrooms();
    }, [urlClassroomId]);

    // 반 선택 시 해당 반의 학생 목록 가져오기
    useEffect(() => {
        const fetchStudents = async () => {
            if (!selectedClassroomId) {
                setStudents([]);
                return;
            }
            try {
                // 해당 반의 학생 목록 조회 API 호출
                // ApiResponse<List<StudentSummaryResponse>> 구조
                const response = await apiClient.get(`/api/v1/teacher/${selectedClassroomId}/students`);
                const studentList = response.data?.data || [];
                setStudents(studentList);

                // 학생이 1명이면 자동 선택
                if (studentList.length === 1) {
                    setSelectedStudentId(studentList[0].studentId.toString());
                } else {
                    setSelectedStudentId("");
                }
            } catch (error) {
                console.error("학생 목록 조회 실패:", error);
                setStudents([]);
            }
        };
        fetchStudents();
    }, [selectedClassroomId]);

    // 1. 화상 채팅 핵심 객체들
    const [room, setRoom] = useState<Room | undefined>(undefined);
    const [localTrack, setLocalTrack] = useState<LocalVideoTrack | undefined>(undefined);
    const [remoteTracks, setRemoteTracks] = useState<TrackInfo[]>([]);

    // 2. 오디오 녹음 관련(커스텀 훅 사용)
    const [audioStreamTrack, setAudioStreamTrack] = useState<MediaStreamTrack | undefined>(undefined);
    const { isRecording, stopRecording, recordingTime } = useAudioRecorder(audioStreamTrack);
    
    // 3. 사용자 정보
    // 로그인한 사용자 이름 사용
    const participantName = user?.name || 'Unknown User';

    // 4. 미디어 제어
    const [isMuted, setIsMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);

    // 5. 상담 메모
    const [memo, setMemo] = useState("");
    
    // [상태] 상담 종료 안내 화면 표시 여부
    const [showTerminationScreen, setShowTerminationScreen] = useState(false);
    
    // 하드코딩된 역할 대신, 로그인한 사용자 역할(user.role)을 사용
    const userRole = user?.role;


    // LiveKit 토큰 발급 요청
    async function getToken() {
        if (!selectedClassroomId) {
            throw new Error("반을 선택해주세요.");
        }
        if (!selectedStudentId) {
            throw new Error("학생을 선택해주세요.");
        }
        // 백엔드에 studentId와 classroomId를 보내서 토큰 발급
        const response = await apiClient.post(`/api/v1/meeting/token`, {
            studentId: Number(selectedStudentId),
            classroomId: Number(selectedClassroomId)
        });
        return response.data.token;
    }

    // 상담방 입장
    async function joinRoom() {
        if (!selectedClassroomId) return alert("반을 선택해주세요.");
        if (!selectedStudentId) return alert("학생을 선택해주세요.");
        if (!user) return alert("로그인 정보가 없습니다. 다시 로그인해주세요.");

        const room = new Room();
        setRoom(room);

        // 다른 참가자의 트랙 구독 이벤트
        room.on(RoomEvent.TrackSubscribed, (_track: RemoteTrack, publication: RemoteTrackPublication, participant: RemoteParticipant) => {
            setRemoteTracks((prev) => [...prev, { trackPublication: publication, participantIdentity: participant.identity }]);
        });

        // 다른 참가자의 트랙 구독 해제 이벤트
        room.on(RoomEvent.TrackUnsubscribed, (_track: RemoteTrack, publication: RemoteTrackPublication) => {
            setRemoteTracks((prev) => prev.filter((track) => track.trackPublication.trackSid !== publication.trackSid));
        });

        try {
            // 토큰 발급 후 LiveKit 서버에 연결
            const token = await getToken();
            await room.connect(LIVEKIT_URL, token);
            await room.localParticipant.enableCameraAndMicrophone();

            // 로컬 비디오/오디오 트랙 설정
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

    // 선택된 학생 이름 가져오기 (상담 화면에 표시용)
    const selectedStudentName = students.find(s => s.studentId.toString() === selectedStudentId)?.name || "";

    // 입장 전 대기 화면
    if (!room) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
                <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow-lg border border-gray-100">
                    <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">상담실 입장</h2>
                    <div className="space-y-4">
                        {/* 참여자 이름 (로그인한 선생님 이름, 고정) */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">참여자 이름</label>
                            <input
                                className="w-full p-3 border border-gray-200 rounded-lg bg-gray-100 cursor-not-allowed"
                                value={participantName}
                                readOnly
                            />
                        </div>

                        {/* 학생 선택 (1명이면 고정, 2명 이상이면 드랍다운, 0명이어도 드랍다운 표시) */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">상담 학생</label>
                            {students.length === 1 ? (
                                // 학생이 1명이면 자동 선택되어 고정 표시
                                <input
                                    className="w-full p-3 border border-gray-200 rounded-lg bg-gray-100 cursor-not-allowed"
                                    value={students[0].name}
                                    readOnly
                                />
                            ) : (
                                // 학생이 0명 또는 2명 이상이면 드랍다운
                                <select
                                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                                    value={selectedStudentId}
                                    onChange={(e) => setSelectedStudentId(e.target.value)}
                                >
                                    {students.length === 0 ? (
                                        <option value="">등록된 학생이 없습니다</option>
                                    ) : (
                                        <>
                                            <option value="">학생을 선택하세요</option>
                                            {students.map((student) => (
                                                <option key={student.studentId} value={student.studentId}>
                                                    {student.name}
                                                </option>
                                            ))}
                                        </>
                                    )}
                                </select>
                            )}
                        </div>

                        {/* 상담 시작 버튼 */}
                        <button
                            onClick={joinRoom}
                            disabled={!selectedStudentId}
                            className="w-full py-3 bg-primary-600 text-white rounded-lg font-bold hover:bg-primary-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed"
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
            studentName={selectedStudentName}  // 선택된 학생 이름 전달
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

