// 녹음 제어 컴포넌트

import React, { useState } from 'react';

// 1. Props 인터페이스 정의 (recordingTime 포함)
interface Props {
    isRecording: boolean;
    recordingTime: string;
    memo: string; // 메모 추가
    onStart: () => void;
    onStop: (text: string) => void;
}

// 2. React.memo 안에 ( { ... }: Props ) 형태로 타입을 지정해야 합니다.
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
            {/* 3. 녹음 중일 때만 시간 표시 */}
            {isRecording && (
                <span className="timer" style={{ color: 'red', fontWeight: 'bold', fontFamily: 'monospace' }}>
                    ● {recordingTime}
                </span>
            )}
            
            {/* 4. 버튼 로직: 클릭 시 onStart/onStop이 확실히 호출되도록 작성 */}
            <button 
                type="button" // form 전송 방지
                className={`btn ${isRecording ? 'btn-danger' : 'btn-outline-primary'}`}
                onClick={handleClick}
                disabled={isLoading}
            >
                {isRecording ? "녹음 중지" : "녹음 시작"}
            </button>
        </div>
    );
});

// displayName을 설정해주면 디버깅할 때 편리합니다.
RecordingControl.displayName = 'RecordingControl';