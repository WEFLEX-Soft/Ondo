import { useState, useCallback, useEffect} from "react";
import { Room, RoomEvent, RemoteTrack, RemoteTrackPublication, RemoteParticipant, LocalVideoTrack } from "livekit-client";
import { ConsultingRoom } from "../components/ConsultingRoom";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";
import { ConsultingResultPage } from "./ConsultingResultPage";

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

const ConsultingPage = () => {
    useEffect(() => {
        // 1. 현재 접속 프로토콜이 'http:' 인지 확인
        // 2. 동시에 현재 접속지가 'localhost'(개발 환경)가 아닌지 확인
        if (window.location.protocol === 'http:' && window.location.hostname !== 'localhost') {
            // 3. 위 조건이 모두 맞다면, 주소창의 http를 https로 바꿔서 페이지를 다시 불러옴
            window.location.href = `https://${window.location.hostname}${window.location.pathname}`;
        }
    }, []); // 페이지가 처음 로드될 때 딱 한 번만 실행

    // 1. 화상 채팅 핵심 객체들

    // 현재 접속한 방 정보
    const [room, setRoom] = useState<Room | undefined>(undefined);
    // 내 얼굴 화면
    const [localTrack, setLocalTrack] = useState<LocalVideoTrack | undefined>(undefined);
    // 상대방 얼굴 화면
    const [remoteTracks, setRemoteTracks] = useState<TrackInfo[]>([]);

    // 2. 오디오 녹음 관련(커스텀 훅 사용)
    const [audioStreamTrack, setAudioStreamTrack] = useState<MediaStreamTrack | undefined>(undefined);
    const { isRecording, stopRecording, recordingTime } = useAudioRecorder(audioStreamTrack);
    
    // 3. 사용자 및 방 정보
    // 변경이 필요한 뱡향:
    // 실제로는 로그인한 유저 이름을 넣어야 하므로 이 랜덤 로직은 삭제되고 useEffect에서 
    // API로 받아온 이름(user.name)이 setParticipantName으로 들어가게 됩니다.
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
    
    // [상태] 상담 종료 후 결과 페이지 표시 여부
    const [showResultPage, setShowResultPage] = useState(false);
    
    // 변경이 필요한 방향:
    // 로그인 토큰에서 ROLE_TEACHER 인지 ROLE_PARENT 인지 확인.
    // useState를 만들어 그 값을 저장.
    // userRole === 'teacher' 일 때만 녹음/메모 기능을 보여주도록(렌더링) 제한.
    const userRole: 'teacher' | 'parent' = "teacher";

    async function getToken(roomName: string, participantName: string) {
        // 백엔드(Spring Boot)에게 "나(participantName) 이 방(roomName)에 들어갈래!"라고 요청
        const response = await fetch(`${APPLICATION_SERVER_URL}/token`, { 
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ roomName, participantName })
        });
        const data = await response.json();
        return data.token; // 암호화된 긴 문자열(JWT 토큰)을 반환
    }

    async function joinRoom() {
        // 방 이름 입력 필수 체크
        if (!roomName) return alert("상담방 이름을 입력해주세요.");

        const room = new Room(); // 1. LiveKit 방 객체(기계) 생성
        setRoom(room);           // 2. 리액트 상태에 저장 (화면에 뿌려야 하니까)

        // 3. "누가 들어오면 어떻게 할래?" (이벤트 리스너 등록)
        room.on(RoomEvent.TrackSubscribed, (_track: RemoteTrack, publication: RemoteTrackPublication, participant: RemoteParticipant) => {
            // 상대방(Remote)의 얼굴/목소리 트랙이 구독(도착)되면 -> 화면 리스트(remoteTracks)에 추가해라!
            setRemoteTracks((prev) => [...prev, { trackPublication: publication, participantIdentity: participant.identity }]);
        });

        // 4. "누가 나가면 어떻게 할래?"
        room.on(RoomEvent.TrackUnsubscribed, (_track: RemoteTrack, publication: RemoteTrackPublication) => {
            // 상대방 트랙이 끊기면 -> 화면 리스트에서 빼라!
            setRemoteTracks((prev) => prev.filter((track) => track.trackPublication.trackSid !== publication.trackSid));
        });

        // 5. 실제로 방에 입장하기
        try {
            // 입장권 받아오기
            const token = await getToken(roomName, participantName);
            // LiveKit 서버에 연결
            await room.connect(LIVEKIT_URL, token);
            // 브라우저에게 "카메라/마이크 권환 줘" 요청   
            await room.localParticipant.enableCameraAndMicrophone();
            // 내 비디오 트랙 찾아서 저장
            const videoTrack = room.localParticipant.videoTrackPublications.values().next().value?.videoTrack;
            if (videoTrack) setLocalTrack(videoTrack);
            // 내 오디오 트랙 찾아서 저장
            const audioTrack = room.localParticipant.audioTrackPublications.values().next().value?.audioTrack;
            if (audioTrack?.mediaStreamTrack) setAudioStreamTrack(audioTrack.mediaStreamTrack);
        } catch (error) {
            console.error("Join Room Error:", error);
            alert("상담실 접속에 실패했습니다.");
            leaveRoom(); // 에러 시 퇴장 처리
        }
    }

    // 비즈니스 퇴장 판단 (상담 종료 버튼 누를 때)
    const leaveRoom = async () => {
        if (userRole === "teacher" && isRecording) {
            // "선생님"이면서 "녹음 중"인 경우 -> 바로 안 끊습니다.
            stopRecording(true, memo);  // 녹음 저장 명령
            setShowResultPage(true);    // 결과 페이지 표시
        } else {
            // 그 외에는 바로 완전 퇴장
            finalExit();
        }
    };

    // 기술적 완전 종료 (저장까지 다 끝났을 때)
    const finalExit = async () => {
        if (isRecording) stopRecording(false); // 혹시 켜져있으면 끔
        await room?.disconnect();              // LiveKit 서버와 웹소켓 연결 끊기 (가장 중요)
        
        // 모든 상태 초기화
        setRoom(undefined);
        setLocalTrack(undefined);
        setRemoteTracks([]);
        setAudioStreamTrack(undefined);
        setMemo("");
        setShowResultPage(false);
    };

    // 마이크 음소거/해제 토글
    const toggleMute = useCallback(async () => {
        if (!room) return;
        const nextMuted = !isMuted;
        try {
            // 화면(UI) 상태 변경 (빨간 아이콘 띄우기)
            setIsMuted(nextMuted);
            // 실제 하드웨어 마이크 끄기/켜기 (LiveKit 명령)
            await room.localParticipant.setMicrophoneEnabled(!nextMuted);

            // 녹음기 연결 재설정 (녹음 재시작 문제 해결)
            if (nextMuted) {
                // 음소거하면 녹음할 소리가 없으니 트랙을 비움
                setAudioStreamTrack(undefined);
            } else {
                // 다시 켜면, "새로 켜진 마이크 트랙"을 찾아서 녹음기(AudioRecorder)에 다시 꽂아줘야 함
                // 이걸 안 하면 음소거 풀었을 때 녹음이 안 되는 버그가 생김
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


    // 결과 페이지 (상담 직후)
    if (showResultPage) {
        return (
            <ConsultingResultPage 
                onSave={finalExit}  // 저장 버튼 누르면 -> 완전 종료(finalExit) 실행해라
                initialMemo={memo}  // 작성하던 메모 넘겨주기
            />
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

// 이 파일(ConsultingPage.tsx) 하나가 앱의 전체 수명 주기를 관리합니다.
// 탄생: 사용자가 접속함 -> !room 상태라 대기실 보여줌.
// 성장: joinRoom() 호출 -> room 생성 -> 상담실 보여줌.
// 활동: toggleMute, stopRecording 등으로 상호작용.
// 정리: leaveRoom() 호출 -> (교사라면) 결과 페이지 보여줌.
// 소멸: finalExit() 호출 -> 데이터 초기화 -> 다시 1번(대기실)으로 복귀.