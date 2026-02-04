import { apiClient } from './apiClient';

export interface ParentCandidate {
  memberId: number;
  name: string;
  email: string;
  phoneNumber: string;
}

export interface StudentDetail {
  studentId: number;
  classroomId: number;
  studentName: string;
  studentNumber: number;
  birthDate: string;
  gender: string;
  memo: string;
  profileImageUrl: string;
  address: string;
  height: number;
  weight: number;
  bloodType: string;
  allergy: string;
  familyInfo: string;
  dream: string;
  hobby: string;
  memberId: number;
  email: string;
  parentPhoneNumber : string;
}

export interface StudentOndo {
  studentId: number;
  studentNumber: number;
  studentName: string;
  profileImageUrl: string;
  ondo: number;
  recentOndo: number;
  aiAnalysis: string;
  recentDiaryContent?: string;
}

/**
 * 학생 상세 정보를 조회합니다.
 * @param studentId - 학생 ID
 * @returns StudentDetail 객체
 */
export const getStudentDetail = async (studentId: number): Promise<StudentDetail> => {
  const response = await apiClient.get(`/students/${studentId}`);
  return response.data.data;
};

/**
 * 학생 이름으로 부모 후보를 검색합니다.
 * @param classroomId - 현재 반의 ID
 * @param studentName - 학생의 이름
 * @returns ParentCandidate 배열
 */
export const searchParentCandidates = async (
  classroomId: number,
  studentName: string
): Promise<ParentCandidate[]> => {
  const response = await apiClient.get(
    `/teacher/${classroomId}/family-relations/parent-candidates`,
    {
      params: { studentName },
    }
  );
  // API 응답 구조에 따라 실제 데이터 경로를 조정해야 할 수 있습니다.
  // 예: response.data.data 또는 response.data
  return response.data.data;
};

/**
 * 학생과 부모의 가족 관계를 생성합니다.
 * @param classroomId - 현재 반의 ID
 * @param studentMemberId - 학생의 멤버 ID
 * @param parentMemberId - 부모의 멤버 ID
 */
export const createFamilyRelation = async (
  classroomId: number,
  studentMemberId: number,
  parentMemberId: number
): Promise<void> => {
  await apiClient.post(`/teacher/${classroomId}/family-relations`, {
    studentMemberId,
    parentMemberId,
  });
};

/**
 * 반 학생들의 온도 정보를 조회합니다.
 * @param classroomId - 교실 ID
 * @returns StudentOndo 배열
 */
export const getStudentOndo = async (classroomId: number): Promise<StudentOndo[]> => {
  const response = await apiClient.get(`/classrooms/${classroomId}/ondo`);
  return response.data.data;
};