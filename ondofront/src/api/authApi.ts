import { apiClient } from './apiClient';

// 이메일 인증 요청
export interface EmailVerifyRequest {
  email: string;
}

// 이메일 인증 확인
export interface EmailVerifyConfirmRequest {
  email: string;
  code: string;
}

// 회원가입 요청
export interface RegisterRequest {
  email: string;
  username: string;
  password: string;
  confirmPassword: string;
  token: string;
  role: 'ROLE_TEACHER' | 'ROLE_STUDENT' | 'ROLE_PARENT';
}

// 로그인 요청
export interface LoginRequest {
  email: string;
  password: string;
}

export const authApi = {
  // 인증번호 전송
  sendVerificationEmail: async (email: string) => {
    const response = await apiClient.post(
      '/members/email-verifications/register',
      { email },
    );
    return response.data;
  },

  // 인증번호 확인 (토큰 받아오기)
  confirmVerificationCode: async (data: EmailVerifyConfirmRequest) => {
    const response = await apiClient.post(
      '/members/email-verifications/register/confirm',
      data,
    );
    return response.data;
  },

  // 회원가입
  signup: async (data: RegisterRequest) => {
    const response = await apiClient.post('/members', data);
    return response.data;
  },

  // 로그인
  login: async (data: LoginRequest) => {
    const response = await apiClient.post('/auth/login', data);
    return response.data.data;
  },

  // 로그아웃
  logout: async () => {
    await apiClient.post('/auth/logout');
  },

  // 토큰 재발급 요청
  reissue: async () => {
    const response = await apiClient.post('/auth/reissue');
    return response.data.data;
  },

  // 내 정보 조회
  getMe: async () => {
    const response = await apiClient.get('/members/me');
    return response.data.data;
  },

  // 내 역할 조회
  getRole: async () => {
    const response = await apiClient.get('/members/me/role');
    return response.data.data;
  },
};
