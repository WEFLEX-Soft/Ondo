import { apiClient } from './apiClient';

// 카테고리 타입 (백엔드 ObservationCategory와 일치)
export type ObservationCategory =
  | 'STUDY'        // 학습
  | 'LIFE'         // 생활태도
  | 'RELATIONSHIP' // 교우관계
  | 'HEALTH'       // 건강
  | 'INCIDENT'     // 사건사고
  | 'NONE';        // 없음

// 카테고리 한글 매핑
export const CATEGORY_LABELS: Record<ObservationCategory, string> = {
  STUDY: '학습태도',
  LIFE: '생활습관',
  RELATIONSHIP: '교우관계',
  HEALTH: '건강상태',
  INCIDENT: '사건사고',
  NONE: '기타',
};

// 한글 → 영문 카테고리 변환
export const CATEGORY_TO_ENUM: Record<string, ObservationCategory> = {
  '학습태도': 'STUDY',
  '생활습관': 'LIFE',
  '교우관계': 'RELATIONSHIP',
  '건강상태': 'HEALTH',
  '사건사고': 'INCIDENT',
  '기타': 'NONE',
};

// 관찰일지 응답 타입
export interface ObservationLogResponse {
  obsLogId: number;
  classroomId: number;
  studentId: number;
  content: string;
  observationDate: string;
  category: ObservationCategory;
}

// 관찰일지 생성 요청 타입
export interface ObservationLogCreateRequest {
  content: string;
  observationDate: string; // 'YYYY-MM-DD' 형식
  category: ObservationCategory;
}

// 관찰일지 수정 요청 타입
export interface ObservationLogUpdateRequest {
  content?: string;
  observationDate?: string;
  category?: ObservationCategory;
}

// 학생의 관찰일지 목록 조회
export const getObservationLogs = async (studentId: number): Promise<ObservationLogResponse[]> => {
  const response = await apiClient.get(`/obsLog/${studentId}`);
  return response.data.data;
};

// 관찰일지 생성
export const createObservationLog = async (
  studentId: number,
  data: ObservationLogCreateRequest
): Promise<ObservationLogResponse> => {
  const response = await apiClient.post(`/obsLog/${studentId}`, data);
  return response.data.data;
};

// 관찰일지 수정
export const updateObservationLog = async (
  studentId: number,
  logId: number,
  data: ObservationLogUpdateRequest
): Promise<ObservationLogResponse> => {
  const response = await apiClient.patch(`/obsLog/${studentId}/${logId}`, data);
  return response.data.data;
};

// 관찰일지 삭제
export const deleteObservationLog = async (
  studentId: number,
  logId: number
): Promise<void> => {
  await apiClient.delete(`/obsLog/${studentId}/${logId}`);
};
