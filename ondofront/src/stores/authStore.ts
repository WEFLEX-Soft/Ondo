import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { authApi, type LoginRequest } from '../api/authApi'; // 1. authApi 가져오기

// 백엔드와 협의된 User 타입
interface User {
  name: string;
  role: 'teacher' | 'parent';
}

interface AuthState {
  accessToken: string | null;
  user: User | null;
  isAuthenticated: boolean;
  currentClassId: number | null; // 현재 선택된 반 ID
  setCurrentClassId: (id: number | null) => void; // 반 ID 설정 함수
  login: (data: LoginRequest) => Promise<void>;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      user: null,
      isAuthenticated: false,
      currentClassId: null,

      // 반 ID 설정
      setCurrentClassId: (id: number | null) => set({ currentClassId: id }),

      // 로그인 액션 구현
      login: async (data: LoginRequest) => {
        try {
          const response = await authApi.login(data);

          const { accessToken, memberUsername, role } = response;

          if (!accessToken) {
            throw new Error('로그인 응답에 토큰이 없습니다.');
          }

          // 역할(role) 문자열을 프론트엔드 역할 타입으로 변환하는 함수
          const getFrontendRole = (
            backendRole: string,
          ): 'teacher' | 'parent' | 'student' => {
            if (backendRole === 'ROLE_TEACHER') return 'teacher';
            if (backendRole === 'ROLE_STUDENT') return 'student';
            if (backendRole === 'ROLE_PARENT') return 'parent';
            return 'parent';
          };

          const user: User = {
            name: memberUsername,
            role: getFrontendRole(role),
          };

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
        set({
          accessToken: null,
          user: null,
          isAuthenticated: false,
          currentClassId: null, // 로그아웃 시 반 ID도 초기화
        });
        localStorage.removeItem('auth-storage');
      },
    }),
    {
      name: 'auth-storage', // localStorage 키 이름
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
