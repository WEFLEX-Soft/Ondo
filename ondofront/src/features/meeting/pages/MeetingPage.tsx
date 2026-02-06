import { useState, useCallback, useEffect, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { Room, RoomEvent, RemoteTrack, RemoteTrackPublication, RemoteParticipant, LocalVideoTrack, Track } from "livekit-client";
import { MeetingRoom } from "../components/MeetingRoom";
import { useAudioRecorder } from "@/hooks/useAudioRecorder";
import { useAuthStore } from "@/stores/authStore";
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

// 두 오디오 트랙을 하나로 믹싱하는 함수
const mixAudioTracks = (track1: MediaStreamTrack, track2: MediaStreamTrack): { mixedTrack: MediaStreamTrack; audioContext: AudioContext } => {
    const audioContext = new AudioContext();

    const source1 = audioContext.createMediaStreamSource(new MediaStream([track1]));
    const source2 = audioContext.createMediaStreamSource(new MediaStream([track2]));

    const destination = audioContext.createMediaStreamDestination();
    destination.channelCount = 1;

    source1.connect(destination);
    source2.connect(destination);

    return {
        mixedTrack: destination.stream.getAudioTracks()[0],
        audioContext
    };
};

const MeetingPage = () => {
    // URL 파라미터에서 classroomId 및 studentId 가져오기 (자동 선택용)
    const [searchParams] = useSearchParams();
    const urlClassroomId = searchParams.get('classroomId');
    const urlStudentId = searchParams.get('studentId');

    // 2. 스토어에서 로그인한 사용자 정보 가져오기
    const { user } = useAuthStore();

    // 반 정보 상태
    const [classrooms, setClassrooms] = useState<Classroom[]>([]);
    const [selectedClassroomId, setSelectedClassroomId] = useState<string>(urlClassroomId || "");

    // 학생 목록 상태
    const [students, setStudents] = useState<Student[]>([]);
    const [selectedStudentId, setSelectedStudentId] = useState<string>("");

    // URL 경로 기반으로 역할 판단 (/parent/meeting → parent, /teacher/meeting → teacher)
    const isParentRoute = window.location.pathname.includes('/parent/');

    useEffect(() => {
        if (window.location.protocol === 'http:' && window.location.hostname !== 'localhost') {
            window.location.href = `https://${window.location.hostname}${window.location.pathname}`;
        }
    }, []);

    // 데이터 초기화: 학부모는 자녀 정보 API, 선생님은 반/학생 목록 API 사용
    useEffect(() => {
        const initData = async () => {
            if (isParentRoute) {
                // 학부모: 자녀 정보 한 번에 가져오기
                try {
                    const response = await apiClient.get('/meeting/parent/child-info', { baseURL: '/api' });
                    const data = response.data;
                    if (data.found) {
                        setSelectedClassroomId(data.classroomId.toString());
                        setSelectedStudentId(data.studentId.toString());
                        setStudents([{ studentId: data.studentId, name: data.studentName }]);
                    }
                } catch (error) {
                    console.error("자녀 정보 조회 실패:", error);
                }
            } else {
                // 선생님: 반 목록 가져오기
                try {
                    const response = await apiClient.get('/classrooms');
                    const classroomList = response.data?.data || [];
                    setClassrooms(classroomList);

                    if (!urlClassroomId && classroomList.length > 0) {
                        setSelectedClassroomId(classroomList[0].classroomId.toString());
                    }
                } catch (error) {
                    console.error("반 목록 조회 실패:", error);
                }
            }
        };
        initData();
    }, [urlClassroomId, user?.role]);

    // 선생님: 반 선택 시 해당 반의 학생 목록 가져오기
    useEffect(() => {
        if (isParentRoute) return; // 학부모는 위에서 처리
        const fetchStudents = async () => {
            if (!selectedClassroomId) {
                setStudents([]);
                return;
            }
            try {
                const response = await apiClient.get(`/classrooms/${selectedClassroomId}/students`);
                const rawList = response.data?.data || [];
                // 백엔드 studentName → 프론트 name 매핑
                const studentList = rawList.map((s: any) => ({
                    studentId: s.studentId,
                    name: s.studentName
                }));
                setStudents(studentList);

                // URL에 지정된 학생이 있다면 자동 선택, 없다면 1명일 때만 자동 선택
                if (urlStudentId) {
                    setSelectedStudentId(urlStudentId);
                } else if (studentList.length === 1) {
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
    }, [selectedClassroomId, user?.role, urlStudentId]);

    // 선생님: 학생 선택 시 학생 정보 & 이전 상담 기록 가져오기
    useEffect(() => {
        if (isParentRoute || !selectedStudentId) return;

        const fetchStudentData = async () => {
            try {
                // 학생 상세 정보 API 호출
                try {
                    const studentDetailRes = await apiClient.get(`/students/${selectedStudentId}`);
                    const detail = studentDetailRes.data?.data;
                    if (detail) {
                        setStudentInfo({
                            name: detail.studentName,
                            studentNumber: detail.studentNumber || 0,
                            birth: detail.birthDate,
                            phone: detail.parentPhoneNumber,
                            allergy: detail.allergy,
                            profileImageUrl: detail.profileImageUrl,
                        });
                    }
                } catch (error) {
                    console.error("학생 상세 정보 조회 실패:", error);
                    // fallback: 학생 목록에서 이름만 가져오기
                    const student = students.find(s => s.studentId.toString() === selectedStudentId);
                    if (student) {
                        setStudentInfo({
                            name: student.name,
                            studentNumber: 0,
                        });
                    }
                }

                // 이전 상담 기록 조회
                try {
                    const meetingsRes = await apiClient.get('/meeting', {
                        params: { studentId: Number(selectedStudentId) },
                        baseURL: '/api'
                    });
                    const meetingsList = meetingsRes.data?.data || [];

                    // 각 상담의 AI 요약 조회
                    const formattedMeetings = await Promise.all(
                        meetingsList.slice(0, 5).map(async (m: any) => {
                            try {
                                const contentRes = await apiClient.get(`/meeting-content/${m.id}`, { baseURL: '/api' });
                                const content = contentRes.data?.data;
                                const firstCat = content?.categories?.[0];
                                return {
                                    id: m.id,
                                    date: m.createdAt ? new Date(m.createdAt).toLocaleDateString('ko-KR') : '',
                                    category: firstCat?.category || '상담',
                                    summary: firstCat?.summary || m.memo || '(요약 없음)'
                                };
                            } catch {
                                return {
                                    id: m.id,
                                    date: m.createdAt ? new Date(m.createdAt).toLocaleDateString('ko-KR') : '',
                                    category: '상담',
                                    summary: m.memo || '(요약 없음)'
                                };
                            }
                        })
                    );
                    setPreviousMeetings(formattedMeetings);
                } catch (error) {
                    console.error("이전 상담 기록 조회 실패:", error);
                    setPreviousMeetings([]);
                }

                // 관찰일지 조회
                try {
                    const obsRes = await apiClient.get(`/obsLog/${selectedStudentId}`);
                    const obsData = obsRes.data?.data || [];
                    // 최근 5개만 표시
                    setObservationLogs(obsData.slice(0, 5).map((log: any) => ({
                        obsLogId: log.obsLogId,
                        content: log.content,
                        observationDate: log.observationDate,
                        category: log.category
                    })));
                } catch (error) {
                    console.error("관찰일지 조회 실패:", error);
                    setObservationLogs([]);
                }

                // AI 상담 포인트 추천 (관찰일지 + 이전상담 기반)
                try {
                    setAiRecommendations(['AI 상담 포인트 분석 중...']);
                    const aiRes = await apiClient.get(`/meeting/consultation-points/${selectedStudentId}`, {
                        baseURL: '/api'
                    });
                    const points = aiRes.data?.points || [];
                    setAiRecommendations(points.length > 0 ? points : ['상담 포인트를 생성할 데이터가 부족합니다.']);
                } catch (error) {
                    console.error("AI 상담 포인트 조회 실패:", error);
                    setAiRecommendations(['상담 포인트 조회에 실패했습니다.']);
                }

            } catch (error) {
                console.error("학생 정보 조회 실패:", error);
            }
        };

        fetchStudentData();
    }, [selectedStudentId, students, isParentRoute]);

    // 1. 화상 채팅 핵심 객체들
    const [room, setRoom] = useState<Room | undefined>(undefined);
    const [localTrack, setLocalTrack] = useState<LocalVideoTrack | undefined>(undefined);
    const [remoteTracks, setRemoteTracks] = useState<TrackInfo[]>([]);

    // 2. 오디오 녹음 관련(커스텀 훅 사용)
    // 로컬(내 마이크) 녹음 - 별도 마이크 스트림 사용 (음소거와 독립)
    const [audioStreamTrack, setAudioStreamTrack] = useState<MediaStreamTrack | undefined>(undefined);
    const recordingStreamRef = useRef<MediaStream | null>(null); // 녹음 전용 스트림 (cleanup용)
    const { isRecording, stopRecording, recordingTime, onBlobCapturedRef: onTeacherBlobCapturedRef } = useAudioRecorder(audioStreamTrack);
    // 원격(상대방) 녹음
    const [remoteAudioStreamTrack, setRemoteAudioStreamTrack] = useState<MediaStreamTrack | undefined>(undefined);
    const { stopRecording: stopRemoteRecording, onBlobCapturedRef: onParentBlobCapturedRef } = useAudioRecorder(remoteAudioStreamTrack);
    // 상대방 speakerId 저장
    const remoteSpeakerIdRef = useRef<string>("");

    // 양쪽 입장 대기용 (둘 다 입장해야 녹음 시작) - state로 변경해서 순서 무관하게 동작
    const [pendingTeacherTrack, setPendingTeacherTrack] = useState<MediaStreamTrack | null>(null);
    const [pendingParentTrack, setPendingParentTrack] = useState<MediaStreamTrack | null>(null);

    // 합친 녹음용 (fullFile - S3 저장용)
    const [mixedAudioStreamTrack, setMixedAudioStreamTrack] = useState<MediaStreamTrack | undefined>(undefined);
    const mixedAudioContextRef = useRef<AudioContext | null>(null);
    const { stopRecording: stopMixedRecording, onBlobCapturedRef: onMixedBlobCapturedRef } = useAudioRecorder(mixedAudioStreamTrack);

    // 공통 녹음 시작 시점 (양쪽 시간 동기화용)
    const [recordingStartEpoch, setRecordingStartEpoch] = useState<number>(0);

    // 3. 사용자 정보
    // 로그인한 사용자 이름 사용
    const participantName = user?.name || 'Unknown User';

    // 4. 미디어 제어
    const [isMuted, setIsMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);

    // 5. 상담 메모
    const [memo, setMemo] = useState("");

    // 6. 학생 정보 (새로 추가)
    const [studentInfo, setStudentInfo] = useState<{
        name: string;
        studentNumber: number;
        birth?: string;
        phone?: string;
        allergy?: string;
        profileImageUrl?: string;
    } | undefined>(undefined);
    const [previousMeetings, setPreviousMeetings] = useState<Array<{
        id: number;
        date: string;
        category: string;
        summary: string;
    }>>([]);
    const [aiRecommendations, setAiRecommendations] = useState<string[]>([]);
    const [observationLogs, setObservationLogs] = useState<Array<{
        obsLogId: number;
        content: string;
        observationDate: string;
        category: string;
    }>>([]);
    
    // [상태] 상담 종료 안내 화면 표시 여부
    const [showTerminationScreen, setShowTerminationScreen] = useState(false);
    // [상태] 뒤로가기 종료 확인 모달
    const [showLeaveModal, setShowLeaveModal] = useState(false);
    // [상태] 종료 처리 중 (중복 호출 방지)
    const [isLeaving, setIsLeaving] = useState(false);
    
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
        const response = await apiClient.post(`/meeting/token`, {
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

            // 원격 오디오 트랙 추출 → 녹음 대기
            if (publication.kind === 'audio' && publication.audioTrack?.mediaStreamTrack) {
                setPendingParentTrack(publication.audioTrack.mediaStreamTrack);
                // participant.identity 형식: "teacher_13" 또는 "parent_16"
                const idPart = participant.identity.split('_')[1];
                if (idPart) remoteSpeakerIdRef.current = idPart;
                console.log("학부모 트랙 대기 설정 완료");
            }
        });

        // 다른 참가자의 트랙 구독 해제 이벤트
        room.on(RoomEvent.TrackUnsubscribed, (_track: RemoteTrack, publication: RemoteTrackPublication) => {
            setRemoteTracks((prev) => prev.filter((track) => track.trackPublication.trackSid !== publication.trackSid));
        });

        // 상대방(선생님) 퇴장 시 학부모 화면 자동 종료
        room.on(RoomEvent.ParticipantDisconnected, (participant: RemoteParticipant) => {
            // 선생님이 퇴장한 경우 (identity가 "teacher_"로 시작)
            if (participant.identity.startsWith('teacher_')) {
                console.log("선생님이 상담을 종료했습니다.");
                room.disconnect();
                // 녹음 전용 스트림 정리
                if (recordingStreamRef.current) {
                    recordingStreamRef.current.getTracks().forEach(track => track.stop());
                    recordingStreamRef.current = null;
                }
                // 믹싱용 AudioContext 정리
                if (mixedAudioContextRef.current) {
                    mixedAudioContextRef.current.close();
                    mixedAudioContextRef.current = null;
                }
                // 상태 초기화
                setPendingTeacherTrack(null);
                setPendingParentTrack(null);
                setMixedAudioStreamTrack(undefined);
                setRecordingStartEpoch(0);

                setRoom(undefined);
                setLocalTrack(undefined);
                setRemoteTracks([]);
                setAudioStreamTrack(undefined);
                setRemoteAudioStreamTrack(undefined);
                setShowTerminationScreen(true);
            }
        });

        try {
            // 토큰 발급 후 LiveKit 서버에 연결
            const token = await getToken();
            await room.connect(LIVEKIT_URL, token);
            await room.localParticipant.enableCameraAndMicrophone();

            // 기존 참가자의 트랙 확인 (상대방이 먼저 입장한 경우)
            // TrackSubscribed 이벤트가 connect 전에 발생하지 않으므로 수동 확인 필요
            room.remoteParticipants.forEach((participant) => {
                participant.audioTrackPublications.forEach((publication) => {
                    if (publication.audioTrack?.mediaStreamTrack) {
                        if (!isParentRoute) {
                            // 선생님 쪽: 학부모 트랙 설정
                            setPendingParentTrack(publication.audioTrack.mediaStreamTrack);
                            const idPart = participant.identity.split('_')[1];
                            if (idPart) remoteSpeakerIdRef.current = idPart;
                            console.log("기존 참가자(학부모) 트랙 발견, 대기 설정 완료");
                        }
                    }
                });
                // 비디오 트랙도 remoteTracks에 추가 (중복 체크)
                participant.trackPublications.forEach((publication) => {
                    if (publication.track) {
                        setRemoteTracks((prev) => {
                            // 이미 있으면 추가 안 함
                            const exists = prev.some(t => t.trackPublication.trackSid === publication.trackSid);
                            if (exists) return prev;
                            return [...prev, { trackPublication: publication as RemoteTrackPublication, participantIdentity: participant.identity }];
                        });
                    }
                });
            });

            // 로컬 비디오/오디오 트랙 설정
            console.log("videoTrackPublications:", room.localParticipant.videoTrackPublications);
            const videoPub = room.localParticipant.videoTrackPublications.values().next().value;
            console.log("videoPub:", videoPub);
            console.log("videoPub.track:", videoPub?.track);

            const videoTrack = videoPub?.track;
            if (videoTrack) {
                console.log("Setting localTrack:", videoTrack);
                setLocalTrack(videoTrack as LocalVideoTrack);
            } else {
                console.log("videoTrack is undefined!");
            }

            // 선생님만 녹음 (학부모는 녹음 안 함)
            if (!isParentRoute) {
                const audioTrack = room.localParticipant.audioTrackPublications.values().next().value?.track;
                if (audioTrack?.mediaStreamTrack) {
                    // 트랙 복제 - 원본은 LiveKit 전송용, 복제본은 녹음용
                    const clonedTrack = audioTrack.mediaStreamTrack.clone();
                    setPendingTeacherTrack(clonedTrack);
                    recordingStreamRef.current = new MediaStream([clonedTrack]);
                    console.log("선생님 트랙 대기 설정 완료");
                }
            }
        } catch (error) {
            console.error("Join Room Error:", error);
            alert("상담실 접속에 실패했습니다.");
            await room?.disconnect();
            setRoom(undefined);
        }
    }

    // 양쪽 다 입장하면 녹음 시작
    useEffect(() => {
        if (pendingTeacherTrack && pendingParentTrack) {
            console.log("양쪽 입장 확인, 녹음 시작!");

            // 공통 녹음 시작 시점 저장 (시간 동기화용)
            const commonStartTime = Date.now();
            setRecordingStartEpoch(commonStartTime);
            console.log("공통 녹음 시작 시점:", commonStartTime);

            // 1. 합친 트랙 생성 → fullFile 녹음용 (S3 저장)
            const { mixedTrack, audioContext } = mixAudioTracks(pendingTeacherTrack, pendingParentTrack);
            mixedAudioContextRef.current = audioContext;
            setMixedAudioStreamTrack(mixedTrack);

            // 2. 개별 트랙 → STT용
            setAudioStreamTrack(pendingTeacherTrack);
            setRemoteAudioStreamTrack(pendingParentTrack);
        }
    }, [pendingTeacherTrack, pendingParentTrack]);

    // 상담 종료 처리 - /api/meeting/end 호출
    const leaveRoom = async () => {
        // 중복 호출 방지
        if (isLeaving) {
            console.log("이미 종료 처리 중입니다.");
            return;
        }
        setIsLeaving(true);

        if (!isParentRoute) {
            type BlobData = { blob: Blob; audioStartEpoch: number };

            // 선생님 blob 캡처 Promise
            const teacherBlobPromise = new Promise<BlobData | null>((resolve) => {
                if (isRecording) {
                    onTeacherBlobCapturedRef.current = (blob: Blob, audioStartEpoch: number) => {
                        console.log("TEACHER 녹음 blob 캡처 완료");
                        resolve({ blob, audioStartEpoch });
                    };
                } else {
                    resolve(null);
                }
            });

            // 학부모 blob 캡처 Promise
            const parentBlobPromise = new Promise<BlobData | null>((resolve) => {
                if (remoteAudioStreamTrack) {
                    onParentBlobCapturedRef.current = (blob: Blob, audioStartEpoch: number) => {
                        console.log("PARENT 녹음 blob 캡처 완료");
                        resolve({ blob, audioStartEpoch });
                    };
                } else {
                    resolve(null);
                }
            });

            // 합친 녹음 blob 캡처 Promise (fullFile용)
            const mixedBlobPromise = new Promise<Blob | null>((resolve) => {
                if (mixedAudioStreamTrack) {
                    onMixedBlobCapturedRef.current = (blob: Blob) => {
                        console.log("MIXED 녹음 blob 캡처 완료");
                        resolve(blob);
                    };
                } else {
                    resolve(null);
                }
            });

            // 녹음 중단 (S3 업로드 안 함, blob만 캡처)
            if (isRecording) {
                stopRecording(false, memo);
            }
            stopRemoteRecording(false);
            stopMixedRecording(false);

            // 모든 blob 캡처 완료 대기
            const [teacherBlobData, parentBlobData, mixedBlob] = await Promise.all([
                teacherBlobPromise,
                parentBlobPromise,
                mixedBlobPromise
            ]);
            console.log("모든 녹음 blob 캡처 완료, /api/meeting/end 호출 시작");

            // /api/meeting/end 호출
            if (teacherBlobData) {
                try {
                    console.log("[END] recordingStartEpoch (공통) =", recordingStartEpoch);
                    console.log("[END] Date.now() =", Date.now());

                    const formData = new FormData();

                    // fullFile - 합친 녹음 (선생님 + 학부모)
                    if (mixedBlob) {
                        formData.append('fullFile', mixedBlob, `full_${Date.now()}.webm`);
                    } else {
                        // fallback: 합친 녹음이 없으면 선생님 녹음 사용
                        formData.append('fullFile', teacherBlobData.blob, `full_${Date.now()}.webm`);
                    }
                    formData.append('memo', memo);
                    formData.append('studentId', selectedStudentId);

                    // 선생님 녹음 (STT용) - 공통 시작 시점 사용
                    formData.append('teacherFile', teacherBlobData.blob, `teacher_${Date.now()}.webm`);
                    formData.append('teacherStartEpoch', recordingStartEpoch.toString());
                    formData.append('teacherId', (user?.memberId || 0).toString());

                    // 학부모 녹음 (STT용) - 공통 시작 시점 사용
                    if (parentBlobData) {
                        formData.append('parentFile', parentBlobData.blob, `parent_${Date.now()}.webm`);
                        formData.append('parentStartEpoch', recordingStartEpoch.toString());
                        formData.append('parentId', remoteSpeakerIdRef.current || '0');
                    } else {
                        // 학부모 녹음 없으면 빈 blob
                        formData.append('parentFile', new Blob(), 'empty.webm');
                        formData.append('parentStartEpoch', '0');
                        formData.append('parentId', '0');
                    }

                    const response = await fetch('/api/meeting/end', {
                        method: 'POST',
                        body: formData,
                    });

                    if (response.ok) {
                        const meetingId = await response.json();
                        console.log("상담 종료 완료, meetingId:", meetingId);
                    } else {
                        console.error("상담 종료 실패:", response.statusText);
                    }
                } catch (error) {
                    console.error("상담 종료 API 호출 실패:", error);
                }
            }
        } else {
            stopRemoteRecording(false);
        }

        // 바로 UI 정리 + disconnect
        await room?.disconnect();

        // 녹음 전용 스트림 정리
        if (recordingStreamRef.current) {
            recordingStreamRef.current.getTracks().forEach(track => track.stop());
            recordingStreamRef.current = null;
        }

        // 믹싱용 AudioContext 정리
        if (mixedAudioContextRef.current) {
            mixedAudioContextRef.current.close();
            mixedAudioContextRef.current = null;
        }

        // 상태 초기화
        setPendingTeacherTrack(null);
        setPendingParentTrack(null);
        setMixedAudioStreamTrack(undefined);
        setRecordingStartEpoch(0);

        setRoom(undefined);
        setLocalTrack(undefined);
        setRemoteTracks([]);
        setAudioStreamTrack(undefined);
        setRemoteAudioStreamTrack(undefined);
        setMemo("");
        setShowLeaveModal(false);
        setIsLeaving(false);
        if (!isParentRoute) {
            setShowTerminationScreen(true);
        }
    };

    // 상담 중 뒤로가기/새로고침 방지 (선생님만)
    useEffect(() => {
        if (!room || isParentRoute) return;

        // 브라우저 새로고침/탭 닫기 방지
        const handleBeforeUnload = (e: BeforeUnloadEvent) => {
            e.preventDefault();
            e.returnValue = '';
        };

        // 브라우저 뒤로가기 방지 (popstate)
        window.history.pushState(null, '', window.location.href);
        const handlePopState = () => {
            window.history.pushState(null, '', window.location.href);
            setShowLeaveModal(true);
        };
        window.addEventListener('beforeunload', handleBeforeUnload);
        window.addEventListener('popstate', handlePopState);

        return () => {
            window.removeEventListener('beforeunload', handleBeforeUnload);
            window.removeEventListener('popstate', handlePopState);
        };
    }, [room]);

    // 컴포넌트 unmount 시 Room 정리 (다른 페이지로 이동 시)
    useEffect(() => {
        return () => {
            if (room) {
                console.log("컴포넌트 unmount - Room disconnect");
                room.disconnect();
            }
            // 녹음 전용 스트림 정리
            if (recordingStreamRef.current) {
                recordingStreamRef.current.getTracks().forEach(track => track.stop());
                recordingStreamRef.current = null;
            }
            // 믹싱용 AudioContext 정리
            if (mixedAudioContextRef.current) {
                mixedAudioContextRef.current.close();
                mixedAudioContextRef.current = null;
            }
        };
    }, [room]);

    const toggleMute = useCallback(async () => {
        if (!room) return;
        const nextMuted = !isMuted;
        try {
            setIsMuted(nextMuted);
            // setMicrophoneEnabled로 확실하게 음소거
            // 선생님 녹음은 clone된 트랙으로 계속됨, 학부모는 녹음 안 함
            await room.localParticipant.setMicrophoneEnabled(!nextMuted);
            console.log("음소거 상태:", nextMuted);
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
        // 학부모용 UI
        if (isParentRoute) {
            return (
                <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
                    <div className="w-full max-w-md bg-white p-8 rounded-3xl shadow-xl ring-1 ring-orange-100 text-center">

                        {/* 타이틀 */}
                        <h2 className="text-2xl font-extrabold text-gray-900 mb-2">
                        상담실 입장하기
                        </h2>
                        <p className="text-sm text-gray-500 mb-6">
                        상담 시작 전 대기 화면입니다.
                        </p>

                        {/* 참여자 */}
                        <div className="bg-orange-50 rounded-xl p-4 mb-4">
                        <p className="text-sm text-gray-600">참여자</p>
                        <p className="font-bold text-gray-800 mt-1">
                            {participantName}
                        </p>
                        </div>

                        {/* 자녀 */}
                        {selectedStudentId && students.length > 0 && (
                        <div className="bg-amber-50 rounded-xl p-4 mb-6">
                            <p className="text-sm text-gray-600">자녀</p>
                            <p className="font-bold text-gray-800 mt-1">
                            {students.find(s => s.studentId.toString() === selectedStudentId)?.name}
                            </p>
                        </div>
                        )}

                        {/* 버튼 */}
                        <button
                        onClick={joinRoom}
                        disabled={!selectedStudentId}
                        className="
                            w-full py-3 rounded-xl
                            bg-orange-500 text-white font-bold
                            hover:bg-orange-600 transition
                            disabled:bg-gray-300 disabled:cursor-not-allowed
                        "
                        >
                        {selectedStudentId ? '상담실 입장하기' : '상담 정보를 불러오는 중...'}
                        </button>
                    </div>
                    </div>
                );
        }

        // 선생님용 UI
        return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 p-4">
            <div className="w-full max-w-md bg-white p-8 rounded-3xl shadow-lg border border-gray-100 text-center">

            {/* 타이틀 */}
            <h2 className="text-2xl font-extrabold text-gray-800 mb-2">
                상담실 입장하기
            </h2>
            <p className="text-sm text-gray-500 mb-6">
                상담을 시작할 학생을 선택해주세요.
            </p>

            {/* 참여자 */}
            <div className="bg-orange-50 rounded-xl p-4 mb-4">
                <p className="text-sm text-gray-600">참여자</p>
                <p className="font-bold text-gray-800 mt-1">
                    {participantName}
                </p>
                </div>

            {/* 학생 선택 */}
            <div className="bg-amber-50 rounded-xl p-4 mb-6">
                <p className="text-sm text-gray-500 mb-2">상담할 학생</p>

                {students.length === 1 || (urlStudentId && students.some(s => s.studentId.toString() === urlStudentId)) ? (
                <p className="font-bold text-gray-800 mt-1">
                    {students.find(s => s.studentId.toString() === (selectedStudentId))?.name || ""}
                </p>
                ) : (
                <select
                    className="
                    w-full p-3 mt-2 rounded-lg
                    bg-white border border-gray-200
                    focus:ring-2 focus:ring-orange-400
                    outline-none
                    "
                    value={selectedStudentId}
                    onChange={(e) => setSelectedStudentId(e.target.value)}
                >
                    {students.length === 0 ? (
                    <option value="">등록된 학생이 없습니다</option>
                    ) : (
                    <>
                        <option value="">학생을 선택하세요</option>
                        {students.map((student) => (
                        <option
                            key={student.studentId}
                            value={student.studentId}
                        >
                            {student.name}
                        </option>
                        ))}
                    </>
                    )}
                </select>
                )}
            </div>

            {/* 버튼 */}
            <button
                onClick={joinRoom}
                disabled={!selectedStudentId}
                className="
                w-full py-3 rounded-xl
                bg-orange-500 text-white font-bold
                hover:bg-orange-600 transition
                disabled:bg-gray-300 disabled:cursor-not-allowed
                "
            >
                상담 시작하기
            </button>
            </div>
        </div>
        );


    }

    // 상담 진행 화면
    return (
        <>
        <MeetingRoom
            room={room}
            localTrack={localTrack}
            remoteTracks={remoteTracks}
            participantName={participantName}
            studentName={selectedStudentName}
            isCameraOff={isCameraOff}
            isMuted={isMuted}
            recordingTime={recordingTime}
            memo={memo}
            userRole={isParentRoute ? 'parent' : 'teacher'}
            onToggleCamera={toggleCamera}
            onToggleMute={toggleMute}
            onLeaveRoom={leaveRoom}
            onMemoChange={setMemo}
            studentInfo={studentInfo}
            previousMeetings={previousMeetings}
            aiRecommendations={aiRecommendations}
            observationLogs={observationLogs}
        />
        {showLeaveModal && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                <div className="bg-white rounded-2xl p-6 w-80 text-center shadow-lg">
                    <h3 className="text-lg font-bold text-gray-800 mb-2">상담 종료</h3>
                    <p className="text-gray-600 mb-6">상담을 종료하시겠습니까?<br/>종료 시 녹음이 저장됩니다.</p>
                    <div className="flex gap-3">
                        <button
                            onClick={() => setShowLeaveModal(false)}
                            className="flex-1 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
                        >
                            취소
                        </button>
                        <button
                            onClick={() => leaveRoom()}
                            className="flex-1 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600"
                        >
                            종료
                        </button>
                    </div>
                </div>
            </div>
        )}
        </>
    );
};

export default MeetingPage;