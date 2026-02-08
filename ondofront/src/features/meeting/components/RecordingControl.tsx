import React, { useState } from 'react';

// Props 인터페이스 정의
interface Props {
    isRecording: boolean;
    recordingTime: string;
    memo: string;
    onStart: () => void;
    onStop: (text: string) => void;
}

export const RecordingControl = React.memo(({ isRecording, recordingTime, memo, onStart, onStop }: Props) => {
    const [isLoading, setIsLoading] = useState(false);

    const handleClick = async () => {
        if (isLoading) return;
        
        setIsLoading(true);
        try {
            if (isRecording) {
                onStop(memo); 
            } else {
                onStart();
            }
        } catch (error) {
            console.error("녹음 제어 오류:", error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="recording-control" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {/* 녹음 중일 때만 시간 표시 */}
            {isRecording && (
                <span className="timer" style={{ color: 'red', fontWeight: 'bold', fontFamily: 'monospace' }}>
                    ● {recordingTime}
                </span>
            )}
            
            {/* 버튼 로직: 클릭 시 onStart/onStop이 확실히 호출되도록 작성 */}
            <button 
                type="button"
                className={`btn ${isRecording ? 'btn-danger' : 'btn-outline-primary'}`}
                onClick={handleClick}
                disabled={isLoading}
            >
                {isRecording ? "녹음 중지" : "녹음 시작"}
            </button>
        </div>
    );
});

RecordingControl.displayName = 'RecordingControl';