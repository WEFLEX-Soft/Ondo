import { apiClient } from './apiClient';

// 학생 요약 타입 (백엔드 SimpleStudentResponse와 일치)
export interface StudentSummary {
  studentId: number;
  studentNumber: number;
  studentName: string;
  profileImageUrl?: string;
}

// 학급의 학생 목록 조회
export const getStudentsInClass = async (classroomId: number): Promise<StudentSummary[]> => {
  const response = await apiClient.get(`/classrooms/${classroomId}/students`);
  return response.data.data;
};

// 일기 아이템 타입 (백엔드 DiaryResponse와 일치)
export interface DiaryItem {
  diaryId: number;
  studentId: number;
  classroomId: number;
  content: string;
  writtenDate: string;
  mood: 'HAPPY' | 'NORMAL' | 'SAD' | null;
  aiEmotion: 'HAPPY' | 'NORMAL' | 'SAD' | null;
  aiAnalysis: string | null;
}

// 학생의 일기 목록 조회 (교사용)
export const getStudentDiaries = async (studentId: number): Promise<DiaryItem[]> => {
  const response = await apiClient.get(`/diaries/${studentId}`);
  return response.data.data;
};

// Draft 생성 응답 타입
export interface DiaryDraftResponse {
  draftId: number;
  requestId: string;
  draftContent: string;
  llmConfidence: number;
  needsReview: boolean;
  imageViewUrl: string;
  sentiment: string;
  emotions: Record<string, number>;
  // 미완료 Draft 목록용 추가 필드
  studentId?: number;
  studentName?: string;
  createdAt?: string;
}

// Draft 생성 (OCR + LLM 분석)
export const createDiaryDraft = async (
  studentId: number,
  image: File
): Promise<DiaryDraftResponse> => {
  const formData = new FormData();
  formData.append('studentId', studentId.toString());
  formData.append('image', image);

  const response = await apiClient.post('/ocr/diaries/drafts', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });

  return response.data;
};

// Draft를 Diary로 저장
export const saveDiaryFromDraft = async (
  draftId: number,
  finalContent?: string
): Promise<{ diaryId: number }> => {
  const params = new URLSearchParams();
  params.append('draftId', draftId.toString());
  if (finalContent) {
    params.append('finalContent', finalContent);
  }

  const response = await apiClient.post(`/ocr/diaries?${params.toString()}`);

  return response.data;
};

// 학생별 미완료 Draft 조회
export const getPendingDraft = async (studentId: number): Promise<DiaryDraftResponse | null> => {
  try {
    const response = await apiClient.get('/ocr/diaries/drafts/pending', {
      params: { studentId },
    });
    return response.data;
  } catch {
    return null;
  }
};

// 학급 전체 미완료 Draft 목록 조회
export const getPendingDraftsByClassroom = async (classroomId: number): Promise<DiaryDraftResponse[]> => {
  try {
    const response = await apiClient.get('/ocr/diaries/drafts/pending/classroom', {
      params: { classroomId },
    });
    return response.data || [];
  } catch {
    return [];
  }
};

// 일기 미작성 학생 타입
export interface UnwrittenStudent {
  id: number;
  studentNumber: number;
  name: string;
}

// 오늘 일기 미작성 학생 조회
export const getUnwrittenDiaryStudents = async (classroomId: number): Promise<UnwrittenStudent[]> => {
  const response = await apiClient.get(`/diaries/teacher/today/${classroomId}`);
  return response.data.data;
};

// ========== 상담(Meeting) 관련 API ==========

// 상담 기록 타입
export interface MeetingRecord {
  id: number;
  teacherId: number | null;
  studentId: number | null;
  parentId: number | null;
  meetingType: string | null;
  category: string | null;
  meetingDuration: number | null;
  s3Key: string | null;
  originalFileName: string | null;
  memo: string | null;
  createdAt: string;
}

// 학생별 상담 기록 조회
export const getMeetingsByStudent = async (studentId: number): Promise<MeetingRecord[]> => {
  const response = await apiClient.get('/meeting', {
    params: { studentId },
    baseURL: '/api',
  });
  return response.data.data || [];
};

// 상담일지 타입
export interface MeetingLog {
  meetingId: number;
  content: string;
  createdAt: string;
  updatedAt: string;
}

// 상담일지 조회
export const getMeetingLog = async (meetingId: number): Promise<MeetingLog | null> => {
  try {
    const response = await apiClient.get(`/meeting/log/${meetingId}`, {
      baseURL: '/api',
    });
    return response.data;
  } catch {
    return null;
  }
};

// AI 요약 내용 타입
export interface MeetingContentResponse {
  meetingContentId: number;
  meetingId: number;
  firstCategory: string | null;
  secondCategory: string | null;
  firstSummary: string | null;
  secondSummary: string | null;
  createdAt: string;
  updatedAt: string;
}

// 상담 AI 요약 조회
export const getMeetingContent = async (meetingId: number): Promise<MeetingContentResponse | null> => {
  try {
    const response = await apiClient.get(`/meeting-content/${meetingId}`, {
      baseURL: '/api',
    });
    return response.data.data;
  } catch {
    return null;
  }
};

// STT 발화 타입
export interface MeetingUtterance {
  id: number;
  speakerRole: 'TEACHER' | 'PARENT';
  speakerId: number;
  content: string;
  absoluteStart: number;
  durationMs: number;
  createdAt: string;
}

// 상담 STT 발화 목록 조회
export const getMeetingUtterances = async (meetingId: number): Promise<MeetingUtterance[]> => {
  try {
    const response = await apiClient.get(`/meeting-content/${meetingId}/transcript`, {
      baseURL: '/api',
    });
    return response.data || [];
  } catch {
    return [];
  }
};

// 상담일지 생성
export const createMeetingLog = async (meetingId: number, content: string): Promise<void> => {
  await apiClient.post(`/meeting/log/${meetingId}`, { content }, {
    baseURL: '/api',
  });
};

// 상담일지 수정
export const updateMeetingLog = async (meetingId: number, content: string): Promise<void> => {
  await apiClient.put(`/meeting/log/${meetingId}`, { content }, {
    baseURL: '/api',
  });
};

// 상담일지 초안 생성 (LLM)
export const generateMeetingLogDraft = async (meetingId: number): Promise<string> => {
  const response = await apiClient.post(`/meeting/log/${meetingId}/generate-draft`, {}, {
    baseURL: '/api',
  });
  return response.data.draft;
};
