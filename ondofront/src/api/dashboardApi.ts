import { apiClient } from './apiClient';

export interface TeacherDashboardResponse {
  classroomId: number;
  teacherId: number;
  teacherUsername: string;
  classroomName: string;
  year: number;
  description: string;
}

export const getTeacherDashboard = async (): Promise<TeacherDashboardResponse> => {
  const response = await apiClient.get('/dashboard/teacher');
  return response.data.data;
};
