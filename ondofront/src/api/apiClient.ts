import axios from 'axios';
import { useAuthStore } from '../stores/authStore';
import { authApi } from './authApi';

const BASE_URL = '/api/v1';

// 앱 전역에서 사용할 axios 인스턴스 생성
export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // 쿠키를 포함한 요청을 위해 설정
});

// Axios 요청 인터셉터 설정
apiClient.interceptors.request.use(
  (config) => {
    // 스토어를 거치지 않고 localStorage에서 직접 토큰을 꺼내는 방식
    // (Zustand persist 미들웨어가 'auth-storage' 키로 저장)
    const storage = localStorage.getItem('auth-storage');

    if (storage) {
      try {
        const parsed = JSON.parse(storage);
        const token = parsed.state?.accessToken;

        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch (e) {
        console.error('Local storage parse error:', e);
      }
    }

    return config;
  },
  (error) => Promise.reject(error),
);

// 응답 인터셉터
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (originalRequest.url?.includes('/reissue')) {
      // 여기서 에러를 반환하면 아래 catch 블록으로 넘어가서 로그아웃 처리됨
      return Promise.reject(error);
    }

    // 401 에러이고, 아직 재시도하지 않은 요청이라면 (!originalRequest._retry)
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true; // 무한 루프 방지용 플래그

      try {
        // 스토어에서 리프레시 토큰 가져오기
        const { refreshToken, setTokens, logout } = useAuthStore.getState();

        if (!refreshToken) {
          // 리프레시 토큰도 없으면 진짜 로그아웃
          throw new Error('No refresh token');
        }

        // 백엔드에 재발급 요청 (/auth/reissue)
        const { accessToken: newAccess, refreshToken: newRefresh } =
          await authApi.reissue(refreshToken);

        // 새 토큰으로 스토어 업데이트
        setTokens(newAccess, newRefresh);

        // 실패했던 요청의 헤더를 새 토큰으로 교체
        originalRequest.headers.Authorization = `Bearer ${newAccess}`;

        // 실패했던 요청 다시 시도 (재발송)
        return apiClient(originalRequest);
      } catch (reissueError) {
        // 재발급도 실패하면 진짜 로그아웃 처리
        console.error('토큰 재발급 실패:', reissueError);
        useAuthStore.getState().logout();
        window.location.href = '/login';
        return Promise.reject(reissueError);
      }
    }

    return Promise.reject(error);
  },
);
