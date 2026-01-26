import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import apiClient from '../api/apiClient'; // 공용 apiClient를 import 합니다.

// 백엔드와 협의된 User 타입 (예시)
interface User {
    name: string;
    role: 'teacher' | 'parent';
}

interface AuthState {
    token: string | null;
    user: User | null;
    isAuthenticated: boolean;
    login: (loginId: string, password: string) => Promise<void>;
    logout: () => void;
    // setUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>()(
    // `persist` middleware를 사용해 F5(새로고침) 해도 로그인 상태가 유지되도록 합니다.
    persist(
        (set, get) => ({
            token: null,
            user: null,
            isAuthenticated: false,

            // 로그인 액션
            login: async (loginId, password) => {
                try {
                    // 1. 백엔드의 로그인 API 호출 (apiClient 사용)
                    const response = await apiClient.post(`/api/v1/auth/login`, {
                        username: loginId,
                        password,
                    });

                    // 2. 응답으로부터 토큰과 사용자 정보 추출
                    const { accessToken, memberUsername, role } = response.data;

                    if (!accessToken) {
                        throw new Error('로그인 응답 형식이 올바르지 않습니다.');
                    }

                    // 백엔드 응답을 User 형식으로 변환
                    const user: User = {
                        name: memberUsername,
                        role: role === 'ROLE_TEACHER' ? 'teacher' : 'parent',
                    };

                    // 3. 스토어 상태 업데이트
                    set({ token: accessToken, user, isAuthenticated: true });

                    console.log('로그인 성공!');
                    
                    // TODO: 로그인 성공 후 메인 페이지로 이동하는 로직 추가
                    // window.location.href = '/dashboard';

                } catch (error) {
                    console.error('로그인 실패:', error);
                    // 실패 시 상태 초기화
                    set({ token: null, user: null, isAuthenticated: false });
                    throw error;
                }
            },

            // 로그아웃 액션
            logout: () => {
                set({ token: null, user: null, isAuthenticated: false });
                // TODO: 로그아웃 후 로그인 페이지로 이동
                // window.location.href = '/login';
            },
            
            // setUser: (user: User) => {
            //     set({user});
            // }

        }),
        {
            name: 'auth-storage', // localStorage에 저장될 때 사용될 키 이름
        }
    )
);
