import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { authApi, type LoginRequest } from '../api/authApi';

interface User {
  memberId: number;
  name: string;
  role: 'teacher' | 'parent' | 'student';
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  user: User | null;
  isAuthenticated: boolean;
  currentClassId: number | null; // 현재 선택된 반 ID
  setCurrentClassId: (id: number | null) => void; // 반 ID 설정 함수
  login: (data: LoginRequest) => Promise<void>;
  logout: () => Promise<void>;
  setTokens: (accessToken: string, refreshToken: string) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      user: null,
      isAuthenticated: false,
      currentClassId: null,

      setCurrentClassId: (id: number | null) => set({ currentClassId: id }),

      login: async (data: LoginRequest) => {
        try {
          const response = await authApi.login(data);
          const { accessToken, refreshToken, memberId, memberUsername, role } = response;

          if (!accessToken || !refreshToken) {
            throw new Error('로그인 응답에 토큰이 없습니다.');
          }

          const getFrontendRole = (
            backendRole: string,
          ): 'teacher' | 'parent' | 'student' => {
            // 운영 서버 로그 확인 후 최종 수정: ROLE_USER를 교사로 간주
            switch (backendRole) {
              case 'ROLE_TEACHER':
              case 'ROLE_ADMIN':
              case 'ROLE_USER': // 운영 서버에서 teacher@test.com이 ROLE_USER로 들어오므로 teacher로 간주
                return 'teacher';
              case 'ROLE_STUDENT':
                return 'student';
              case 'ROLE_PARENT':
                return 'parent';
              default:
                console.error('알 수 없는 백엔드 역할:', backendRole);
                return 'student'; // 안전한 기본값
            }
          };

          const user: User = {
            memberId,
            name: memberUsername,
            role: getFrontendRole(role),
          };

          set({
            accessToken,
            refreshToken,
            user,
            isAuthenticated: true,
          });

          console.log(`로그인 성공: ${user.name}, 역할: ${user.role}`);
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

      logout: async () => {
        try {
          if (authApi.logout) {
            await authApi.logout();
            console.log('서버 로그아웃 성공');
          }
        } catch (error) {
          console.error(
            '서버 로그아웃 실패 (클라이언트 강제 로그아웃 진행):',
            error,
          );
        } finally {
          set({
            accessToken: null,
            refreshToken: null,
            user: null,
            isAuthenticated: false,
            currentClassId: null,
          });
          localStorage.removeItem('auth-storage');
        }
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