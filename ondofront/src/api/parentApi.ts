import { apiClient } from './apiClient';

interface ConnectFamilyRequest {
  childAccountId: string;
}

export interface FamilyRelationResponse {
  childId: number;
  childName: string;
  grade: number;
  roomName: string;
  studentNumber: number;
  teacherName: string;
  parentId: number;
  profileImageUrl: string | null;
}

/**
 * 학부모가 자녀의 계정 ID를 통해 가족 관계 연결을 요청합니다.
 * @param childAccountId - 연결할 자녀의 계정 ID
 */
export const connectFamilyRelation = async (childAccountId: string): Promise<void> => {
  const requestBody: ConnectFamilyRequest = { childAccountId };
  await apiClient.post('/familyRelation', requestBody);
};

/**
 * 연결된 자녀 목록을 조회합니다.
 */
export const getFamilyRelation = async (): Promise<FamilyRelationResponse[]> => {
  const response = await apiClient.get('/familyRelation');
  return response.data.data;
};