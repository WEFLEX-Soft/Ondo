// 브라우저에서 녹음된 오디오 데이터(Blob)를 서버로 전송하는 창구 역할
// 전역 API 폴더 사용 권장

export const uploadAudio = async (blob: Blob, memo: string) => {
    const formData = new FormData();
    // 파일명 생성 시 ISOString의 .ms 부분도 치환해주는 것이 윈도우 파일 시스템에서 더 안전합니다.
    const fileName = `rec_${new Date().toISOString().replace(/[:.]/g, '-')}.webm`;
    formData.append("file", blob, fileName);
    formData.append("memo", memo);

    // URL 끝에 /가 있든 없든 깔끔하게 합쳐지도록 처리
    const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:6080";
    
    try {
        // 호준님과 합의한 엔드포인트로 변경
        const response = await fetch(`${apiUrl}/api/meeting/save`, {
            method: "POST",
            body: formData,
        });

        if (!response.ok) throw new Error("상담 데이터 저장 실패");
        return response.json();
    } catch (error) {
        console.error("저장 중 오류:", error);
        throw error;
    }
};