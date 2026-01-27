import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { authApi, type LoginRequest } from '../api/authApi';

interface User {
  name: string;
  role: 'teacher' | 'parent';
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  isAuthenticated: boolean;
  login: (data: LoginRequest) => Promise<void>;
  logout: () => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,

      // 로그인 액션 구현
      login: async (data: LoginRequest) => {
        try {
          const response = await authApi.login(data);
          const { accessToken, refreshToken, memberUsername, role } = response;

          if (!accessToken || !refreshToken) {
            throw new Error('로그인 응답에 토큰이 없습니다.');
          }

          const user: User = {
            name: memberUsername,
            role: role === 'ROLE_USER' ? 'teacher' : 'parent', // USER_ROLE 매핑 교사로 하는지 확인 필요
          };

          set({
            accessToken,
            refreshToken,
            user,
            isAuthenticated: true,
          });

          console.log('로그인 성공:', user.name);
        } catch (error) {
          console.error('로그인 실패:', error);
          set({
            accessToken: null,
            refreshToken: null,
            user: null,
            isAuthenticated: false,
          });
          throw error;
        }
      },

      // 로그아웃 액션
      logout: () => {
        set({
          accessToken: null,
          refreshToken: null,
          user: null,
          isAuthenticated: false,
        });
        localStorage.removeItem('auth-storage'); // 스토리지도 비워줌
      },

      setTokens: (accessToken, refreshToken) => {
        set({ accessToken, refreshToken });
      },
    }),
    {
      name: 'auth-storage',
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
