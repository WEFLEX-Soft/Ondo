import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { authApi, type LoginRequest } from '../api/authApi'; // 1. authApi 가져오기

// 백엔드와 협의된 User 타입
interface User {
  name: string;
  role: 'teacher' | 'parent';
}

interface AuthState {
  accessToken: string | null; // 2. token -> accessToken으로 이름 변경 (중요!)
  user: User | null;
  isAuthenticated: boolean;
  login: (data: LoginRequest) => Promise<void>; // 3. 인자를 객체 하나로 받음
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null, // 초기값도 accessToken으로 변경
      user: null,
      isAuthenticated: false,

      // 로그인 액션 구현
      login: async (data: LoginRequest) => {
        try {
          // 4. authApi를 통해 로그인 요청 (apiClient 직접 호출 X)
          const response = await authApi.login(data);

          // authApi에서 이미 response.data를 리턴하므로 바로 필드 접근 가능
          // (백엔드 응답 필드명이 accessToken, memberUsername, role 이라고 가정)
          const { accessToken, memberUsername, role } = response;

          if (!accessToken) {
            throw new Error('로그인 응답에 토큰이 없습니다.');
          }

          // 사용자 정보 변환
          const user: User = {
            name: memberUsername,
            role: role === 'ROLE_TEACHER' ? 'teacher' : 'parent',
          };

          // 5. 상태 업데이트 (변수명 accessToken 주의)
          set({
            accessToken: accessToken,
            user,
            isAuthenticated: true,
          });

          console.log('로그인 성공:', user.name);
        } catch (error) {
          console.error('로그인 실패:', error);
          set({ accessToken: null, user: null, isAuthenticated: false });
          throw error;
        }
      },

      // 로그아웃 액션
      logout: () => {
        set({ accessToken: null, user: null, isAuthenticated: false });
        localStorage.removeItem('auth-storage'); // 스토리지도 비워줌
      },
    }),
    {
      name: 'auth-storage', // localStorage 키 이름
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
