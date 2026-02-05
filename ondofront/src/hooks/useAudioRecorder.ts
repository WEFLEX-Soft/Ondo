import { useState, useCallback, useRef, useEffect } from 'react';

interface AudioRecorderConfig {
    onFileSaved?: (blob: Blob, filename: string) => void;
    meetingId?: string;
    studentId?: string;
}

export const useAudioRecorder = (streamTrack: MediaStreamTrack | undefined, config?: AudioRecorderConfig) => {
    const [isRecording, setIsRecording] = useState(false);
    const [recorder, setRecorder] = useState<MediaRecorder | null>(null);
    const [seconds, setSeconds] = useState(0);
    const timerRef = useRef<NodeJS.Timeout | null>(null);
    const onendedHandlerRef = useRef<(() => void) | null>(null);
    const isUserStopRef = useRef(false);
    const hasStoppedRef = useRef(false); // 녹음이 의도적으로 중단됨
    const audioContextRef = useRef<AudioContext | null>(null);
    const prevStreamTrackRef = useRef<MediaStreamTrack | undefined>(undefined); // 이전 streamTrack 추적
    const memoRef = useRef<string>(''); // 메모를 저장할 Ref
    const audioStartEpochRef = useRef<number>(0); // 녹음 시작 시각 (epoch ms)
    // save 완료 후 meetingId를 전달하기 위한 콜백
    const onSaveCompleteRef = useRef<((meetingId: number, blob: Blob, audioStartEpoch: number) => void) | null>(null);
    // 녹음 중단 시 blob 캡처 콜백 (S3 저장 여부와 무관하게 항상 호출)
    const onBlobCapturedRef = useRef<((blob: Blob, audioStartEpoch: number) => void) | null>(null);

    const uploadRecordingToBackend = useCallback(async (blob: Blob, filename: string) => {
        try {
            const formData = new FormData();
            formData.append('file', blob, filename);
            formData.append('memo', memoRef.current);

            if (config?.meetingId) formData.append('meetingId', config.meetingId);
            if (config?.studentId) formData.append('studentId', config.studentId);

            const response = await fetch('/api/meeting/save', {
                method: 'POST',
                body: formData
            });

            if (!response.ok) throw new Error(`Upload failed: ${response.statusText}`);

            const meetingId = await response.json();
            console.log("상담 데이터(녹음+메모) 저장 완료, meetingId:", meetingId);

            // save 완료 콜백 호출 (transcript 처리용)
            if (onSaveCompleteRef.current) {
                onSaveCompleteRef.current(meetingId, blob, audioStartEpochRef.current);
                onSaveCompleteRef.current = null;
            }
        } catch (error) {
            console.error("업로드 실패:", error);
        }
    }, [config]);

    // ✅ 수정: 두 번째 인자로 memoText를 받도록 변경
    const stopRecording = useCallback((saveFile: boolean = true, memoText: string = '') => {
        if (recorder && recorder.state !== 'inactive') {
            isUserStopRef.current = saveFile;
            memoRef.current = memoText; // 전달받은 메모 업데이트
            hasStoppedRef.current = true; // 의도적 중단 표시
            recorder.stop();
        }
    }, [recorder]);

    const startRecording = useCallback(() => {
        if (!streamTrack || streamTrack.readyState === 'ended') return;

        // 새 녹음 시작 시 플래그 리셋
        hasStoppedRef.current = false;

        if (onendedHandlerRef.current && streamTrack) {
            streamTrack.removeEventListener('ended', onendedHandlerRef.current);
        }

        // 모노 변환 (Google STT 호환 - 1채널)
        const audioContext = new AudioContext();
        audioContextRef.current = audioContext;
        const source = audioContext.createMediaStreamSource(new MediaStream([streamTrack]));

        const gainNode = audioContext.createGain();
        gainNode.channelCount = 1;
        gainNode.channelCountMode = 'explicit';
        gainNode.channelInterpretation = 'speakers';

        const destination = audioContext.createMediaStreamDestination();
        destination.channelCount = 1;

        source.connect(gainNode);
        gainNode.connect(destination);

        const monoStream = destination.stream;
        const mediaRecorder = new MediaRecorder(monoStream, { mimeType: 'audio/webm' });
        const chunks: Blob[] = [];

        mediaRecorder.ondataavailable = (e) => {
            if (e.data.size > 0) chunks.push(e.data);
        };

        mediaRecorder.onstop = () => {
            const today = new Date();
            const dateStr = today.toISOString().split('T')[0]; // YYYY-MM-DD 형식
            const timestamp = today.getTime(); // 중복 방지용 숫자

            // 💡 파일명 조합 (원하는 대로 수정 가능)
            // 예: 2024-05-22_student123_171638...webm
            const studentId = config?.studentId || 'unknown';
            const filename = `${dateStr}_${studentId}_${timestamp}.webm`;

            const audioBlob = new Blob(chunks, { type: 'audio/webm' });

            // S3 저장 (saveFile=true일 때만)
            if (isUserStopRef.current) {
                uploadRecordingToBackend(audioBlob, filename);
                if (config?.onFileSaved) config.onFileSaved(audioBlob, filename);
            }

            // blob 캡처 콜백 (S3 저장 여부와 무관)
            if (onBlobCapturedRef.current) {
                onBlobCapturedRef.current(audioBlob, audioStartEpochRef.current);
                onBlobCapturedRef.current = null;
            }

            setIsRecording(false);
            setRecorder(null);
            if (timerRef.current) {
                clearInterval(timerRef.current);
                timerRef.current = null;
            }
            // AudioContext 정리
            if (audioContextRef.current) {
                audioContextRef.current.close();
                audioContextRef.current = null;
            }
        };

        const endHandler = () => {
            isUserStopRef.current = false;
            if (mediaRecorder.state !== 'inactive') mediaRecorder.stop();
        };

        onendedHandlerRef.current = endHandler;
        streamTrack.addEventListener('ended', endHandler, { once: true });

        audioStartEpochRef.current = Date.now(); // 녹음 시작 시각 기록
        mediaRecorder.start();
        setRecorder(mediaRecorder);
        setIsRecording(true);
        setSeconds(0);
        timerRef.current = setInterval(() => setSeconds(prev => prev + 1), 1000);
    }, [streamTrack, uploadRecordingToBackend, config]);

    // streamTrack이 새로운 트랙으로 변경되면 플래그 리셋
    useEffect(() => {
        if (streamTrack && streamTrack !== prevStreamTrackRef.current) {
            // 새로운 streamTrack이 들어옴 → 새 상담 시작
            hasStoppedRef.current = false;
            setSeconds(0);
            prevStreamTrackRef.current = streamTrack;
        }
        if (!streamTrack) {
            prevStreamTrackRef.current = undefined;
            setSeconds(0);  // 녹음 시간 초기화
        }
    }, [streamTrack]);

    useEffect(() => {
        // 의도적으로 중단한 경우 자동 재시작 안 함
        if (streamTrack && !recorder && !hasStoppedRef.current) {
            startRecording();
        }
    }, [streamTrack, recorder, startRecording]);

    useEffect(() => {
        if (!streamTrack && recorder && recorder.state === 'recording') {
            stopRecording(false);
        }
    }, [streamTrack, recorder, stopRecording]);

    const formatTime = () => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return {
        isRecording,
        stopRecording,
        recordingTime: formatTime(),
        onSaveCompleteRef,
        onBlobCapturedRef,
    };
};
