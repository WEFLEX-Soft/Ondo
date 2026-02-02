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

// --- [API Functions] ---

export const authApi = {
  // 인증번호 전송
  sendVerificationEmail: async (email: string) => {
    // MemberController: @PostMapping("/email/send")
    const response = await apiClient.post(
      '/members/email-verifications/register',
      { email },
    );
    return response.data;
  },

  // 인증번호 확인 (토큰 받아오기)
  confirmVerificationCode: async (data: EmailVerifyConfirmRequest) => {
    // MemberController: @PostMapping("/email/verify")
    // 응답에 아마 { token: "..." } 같은 값이 들어있을 것임
    const response = await apiClient.post(
      '/members/email-verifications/register/confirm',
      data,
    );
    return response.data; // 여기서 받은 데이터를 확인해서 token을 추출해야 함
  },

  // 회원가입
  signup: async (data: RegisterRequest) => {
    // MemberController: @PostMapping (root)
    const response = await apiClient.post('/members', data);
    return response.data;
  },

  // 로그인
  login: async (data: LoginRequest) => {
    // AuthController: @PostMapping("/login")
    const response = await apiClient.post('/auth/login', data);
    return response.data.data; // { accessToken: "...", refreshToken: "..." }
  },

  // 로그아웃
  logout: async () => {
    await apiClient.post('/auth/logout');
  },

  // 토큰 재발급 요청
  reissue: async (refreshToken: string) => {
    const response = await apiClient.post('/auth/reissue', { refreshToken });
    return response.data;
  },

  // 내 정보 조회
  getMe: async () => {
    const response = await apiClient.get('/members/me');
    return response.data.data; // { email, username, ... }
  },

  // 내 역할 조회
  getRole: async () => {
    const response = await apiClient.get('/members/me/role');
    return response.data.data; // { role: "..." }
  },
};
