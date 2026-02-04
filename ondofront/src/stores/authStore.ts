import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { authApi, type LoginRequest } from '../api/authApi';
import { useOcrStore } from './ocrStore';
import { useToastStore } from './toastStore';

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
          // 1. 로그인 API 호출해서 토큰부터 받기
          const tokenResponse = await authApi.login(data);
          const { accessToken, refreshToken } = tokenResponse;

          if (!accessToken || !refreshToken) {
            throw new Error('로그인 응답에 토큰이 없습니다.');
          }

          // 2. 토큰을 먼저 스토어에 설정. 이래야 다음 API 호출 시 인증 가능.
          set({ accessToken, refreshToken, isAuthenticated: true });

          // 3. 역할 정보와 유저 정보를 동시에 요청
          const [roleResponse, meResponse] = await Promise.all([
            authApi.getRole(),
            authApi.getMe(),
          ]);

          const backendRole = roleResponse.role;
          const { username, memberId } = meResponse;

          const getFrontendRole = (
            beRole: string,
          ): 'teacher' | 'parent' | 'student' => {
            if (beRole.includes('TEACHER')) return 'teacher';
            if (beRole.includes('PARENT')) return 'parent';
            if (beRole.includes('STUDENT')) return 'student';
            // 기본값 또는 예외 처리
            console.warn(`알 수 없는 백엔드 역할 [${beRole}], 학생으로 간주합니다.`);
            return 'student';
          };
          
          const user: User = {
            memberId: memberId, // meResponse에서 받은 memberId 사용 (API 명세에 따라 필드명 확인 필요)
            name: username, // meResponse에서 받은 username 사용
            role: getFrontendRole(backendRole),
          };

          // 4. 최종적으로 유저 정보 설정
          set({ user });

          console.log(`로그인 성공: ${user.name}, 역할: ${user.role}`);
        } catch (error) {
          console.error('로그인 실패:', error);
          // 실패 시 모든 인증 정보 초기화
          set({
            accessToken: null,
            refreshToken: null,
            user: null,
            isAuthenticated: false,
          });
          throw error; // 에러를 다시 던져서 LoginPage에서 처리할 수 있도록 함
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
          // OCR UI 상태만 초기화 (localStorage는 유지 - 다시 로그인 시 복원)
          useOcrStore.getState().clearUIOnly();
          // 토스트 초기화 (분석 중 등 loading 토스트 제거)
          useToastStore.getState().clear();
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