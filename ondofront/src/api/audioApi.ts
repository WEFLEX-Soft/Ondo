/**
 * @file 오디오 관련 API 요청을 처리하는 함수들을 정의합니다.
 */

/**
 * 브라우저에서 녹음된 오디오 데이터(Blob)와 메모를 서버로 전송합니다.
 *
 * @param {Blob} blob - 서버로 전송할 오디오 데이터 Blob 객체입니다.
 * @param {string} memo - 오디오 파일과 함께 저장될 메모(상담 내용)입니다.
 * @returns {Promise<any>} 서버로부터의 응답을 나타내는 Promise 객체입니다. 성공 시 JSON 응답을, 실패 시 에러를 반환합니다.
 */
export const uploadAudio = async (blob: Blob, memo: string) => {
    const formData = new FormData();

    // 파일 이름이 중복되지 않고, 파일 시스템에서 안전하게 사용될 수 있도록 ISO 형식의 날짜를 기반으로 생성합니다.
    // 예: rec_2023-10-27T12-30-00-000Z.webm
    const fileName = `rec_${new Date().toISOString().replace(/[:.]/g, '-')}.webm`;

    // FormData에 파일과 메모를 추가합니다.
    // 'file' 키는 서버에서 파일을 식별하는 데 사용됩니다.
    formData.append("file", blob, fileName);
    // 'memo' 키는 서버에서 메모 데이터를 식별하는 데 사용됩니다.
    formData.append("memo", memo);

    // 환경 변수에서 API 기본 URL을 가져오고, 없을 경우 로컬 개발용 주소를 사용합니다.
    const apiUrl = import.meta.env.VITE_API_URL || "http://localhost:6080";
    // 상담 내용 저장 API 엔드포인트입니다.
    const endpoint = "/api/meeting/save";
    const fullUrl = `${apiUrl}${endpoint}`;

    try {
        const response = await fetch(fullUrl, {
            method: "POST",
            body: formData, // FormData는 'multipart/form-data' 형식으로 전송됩니다.
        });

        // HTTP 응답 상태가 'ok'가 아닐 경우, 에러를 발생시켜 catch 블록으로 처리를 넘깁니다.
        if (!response.ok) {
            throw new Error(`상담 데이터 저장에 실패했습니다. 상태: ${response.status}`);
        }

        // 성공적인 응답의 경우, JSON 본문을 파싱하여 반환합니다.
        return response.json();
    } catch (error) {
        // 네트워크 오류나 위에서 발생시킨 에러를 콘솔에 기록하고, 다시 외부에 전파합니다.
        console.error("오디오 업로드 중 오류 발생:", error);
        throw error;
    }
};