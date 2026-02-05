import { apiClient } from './apiClient';

export interface TeacherDashboardResponse {
  classroomId: number;
  teacherId: number;
  teacherUsername: string;
  classroomName: string;
  year: number;
  description: string;
}

export interface ParentDashboardResponse {
  classroomId: number;
  teacherId: number;
  teacherUsername: string;
  classroomName: string;
  year: number;
  description: string;
  studentName: string;
  studentNumber: number;
  gender: 'MALE' | 'FEMALE';
}

export const getTeacherDashboard = async (): Promise<TeacherDashboardResponse> => {
  const response = await apiClient.get('/dashboard/teacher');
  return response.data.data;
};

export const getParentDashboard = async (childId: number): Promise<ParentDashboardResponse> => {
  const response = await apiClient.get(`/dashboard/parent/${childId}`);
  return response.data.data;
};