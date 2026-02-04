import { apiClient } from './apiClient';

export interface NoticeRequest {
  classroomId: number;
  text: string;
  noticeDate: string;
}

export interface NoticeResponse {
  noticeId: number;
  noticeDate: string;
  text: string;
}

export interface ApiResponse<T> {
  status: number;
  message: string;
  data: T;
}

export const noticeApi = {
  // 알림장 목록 조회 (교사용)
  getNotices: async (classroomId: number): Promise<ApiResponse<NoticeResponse[]>> => {
    const response = await apiClient.get(`/notices/${classroomId}`);
    return response.data;
  },

  // 알림장 목록 조회 (학부모용)
  getParentNotices: async (childId: number): Promise<NoticeResponse[]> => {
    const response = await apiClient.get(`/notices/parent/${childId}`);
    return response.data;
  },

  // 알림장 등록
  createNotice: async (data: NoticeRequest): Promise<ApiResponse<NoticeResponse>> => {
    const response = await apiClient.post('/notices', data);
    return response.data;
  },

  // 알림장 수정
  updateNotice: async (noticeId: number, data: NoticeRequest): Promise<ApiResponse<string>> => {
    const response = await apiClient.put(`/notices/${noticeId}`, data);
    return response.data;
  },

  // 알림장 삭제
  deleteNotice: async (noticeId: number): Promise<ApiResponse<string>> => {
    const response = await apiClient.delete(`/notices/${noticeId}`);
    return response.data;
  },
};
