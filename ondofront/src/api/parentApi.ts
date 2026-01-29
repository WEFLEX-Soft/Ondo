import { apiClient } from './apiClient';

interface ConnectFamilyRequest {
  childAccountId: string;
}

/**
 * 학부모가 자녀의 계정 ID를 통해 가족 관계 연결을 요청합니다.
 * @param childAccountId - 연결할 자녀의 계정 ID
 */
export const connectFamilyRelation = async (childAccountId: string): Promise<void> => {
  const requestBody: ConnectFamilyRequest = { childAccountId };
  await apiClient.post('/familyRelation', requestBody);
};