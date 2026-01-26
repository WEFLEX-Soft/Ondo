import { apiClient } from './apiClient';

// 1. 이메일 인증 요청
export interface EmailVerifyRequest {
  email: string;
}

// 2. 이메일 인증 확인
export interface EmailVerifyConfirmRequest {
  email: string;
  code: string; // 백엔드 DTO: code
}

// 3. 회원가입 요청 (DTO에 맞춰 수정됨)
export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword: string; // 필수
  token: string; // 이메일 인증 후 받는 토큰
}

// 4. 로그인 요청 (username 사용)
export interface LoginRequest {
  username: string; // 백엔드 DTO: username
  password: string;
}

// --- [API Functions] ---

export const authApi = {
  // [1] 인증번호 전송
  sendVerificationEmail: async (email: string) => {
    // MemberController: @PostMapping("/email/send")
    const response = await apiClient.post('/members/email/send', { email });
    return response.data;
  },

  // [2] 인증번호 확인 (토큰 받아오기)
  confirmVerificationCode: async (data: EmailVerifyConfirmRequest) => {
    // MemberController: @PostMapping("/email/verify")
    // 응답에 아마 { token: "..." } 같은 값이 들어있을 것입니다.
    const response = await apiClient.post('/members/email/verify', data);
    return response.data; // 여기서 받은 데이터를 확인해서 token을 추출해야 함
  },

  // [3] 회원가입
  signup: async (data: RegisterRequest) => {
    // MemberController: @PostMapping (root)
    const response = await apiClient.post('/members', data);
    return response.data;
  },

  // [4] 로그인
  login: async (data: LoginRequest) => {
    // AuthController: @PostMapping("/login")
    const response = await apiClient.post('/auth/login', data);
    return response.data; // { accessToken: "...", refreshToken: "..." }
  },

  // [5] 로그아웃
  logout: async () => {
    await apiClient.post('/auth/logout');
  },
};
