import { apiClient } from './apiClient';

// 타입 정의
export type ScheduleCategory = 'WORK' | 'CLASS' | 'EVENT' | 'COUNSELING';

export interface ClassSchedule {
  id: number;
  classroomId?: number;
  category: ScheduleCategory;
  date: string;
  startTime: string;
  endTime: string;
  title: string;
  content: string;
  studentName?: string;
}

export interface CreateScheduleRequest {
  category: ScheduleCategory;
  studentId?: number;
  date: string;
  startTime: string;
  endTime: string;
  title: string;
  content: string;
}

export interface UpdateScheduleRequest extends CreateScheduleRequest {}

export interface GetScheduleParams {
  from: string;
  to: string;
  category?: ScheduleCategory;
}

// 학부모용 일정 조회 파라미터
export interface GetParentScheduleParams {
  childId: number;
  from: string;
  to: string;
  category?: ScheduleCategory;
}

//API 함수

// 일정 목록 조회
export const getSchedules = async (
  params: GetScheduleParams,
): Promise<ClassSchedule[]> => {
  const response = await apiClient.get('/class-schedules', { params });
  return response.data.data;
};

export const getParentSchedules = async (
  params: GetParentScheduleParams,
): Promise<ClassSchedule[]> => {
  const { childId, ...queryParams } = params;
  const response = await apiClient.get(`/class-schedules/parent/${childId}`, {
    params: queryParams,
  });
  return response.data.data;
};

// 일정 생성
export const createSchedule = async (
  data: CreateScheduleRequest,
): Promise<ClassSchedule> => {
  const response = await apiClient.post('/class-schedules', data);
  return response.data.data;
};

// 일정 수정
export const updateSchedule = async (
  id: number,
  data: UpdateScheduleRequest,
): Promise<ClassSchedule> => {
  const response = await apiClient.put(`/class-schedules/${id}`, data);
  return response.data.data;
};

// 일정 삭제
export const deleteSchedule = async (id: number): Promise<void> => {
  await apiClient.delete(`/class-schedules/${id}`);
};
