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

// 토큰 재발급 진행 상태 (중복 요청 방지)
let isRefreshing = false;
// 재발급 대기 중인 요청들의 큐
let refreshSubscribers: ((token: string) => void)[] = [];

// 큐에 있는 요청들을 재시도하는 함수
const onRefreshed = (accessToken: string) => {
  refreshSubscribers.forEach((callback) => callback(accessToken));
  refreshSubscribers = [];
};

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

        // 토큰이 있고, 재발급 요청이 아닌 경우에만 헤더에 추가
        // 재발급 요청(/auth/reissue)은 만료된 액세스 토큰을 보내지 않도록 함
        if (token && !config.url?.includes('/auth/reissue')) {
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

let isSessionExpired = false;
// 응답 인터셉터
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (isSessionExpired) {
      return Promise.reject(error);
    }

    const originalRequest = error.config;

    // config가 없거나, 재발급 요청 자체가 실패한 경우 바로 reject
    if (!originalRequest || originalRequest.url?.includes('/auth/reissue')) {
      return Promise.reject(error);
    }

    // 401 에러이고, 재시도 요청이 아니며, 로그인 요청이 아닌 경우 재발급 시도
    // (Nginx나 다른 필터가 에러 바디를 보내지 않는 경우를 대비해 isReissueRequired 체크 제거)
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login')
    ) {
      originalRequest._retry = true; // 재시도 플래그 설정

      if (!isRefreshing) {
        isRefreshing = true;

        try {
          const { setTokens } = useAuthStore.getState();

          // 백엔드에 재발급 요청 (/auth/reissue)
          const { accessToken: newAccess, refreshToken: newRefresh } =
            await authApi.reissue();

          // 새 토큰으로 스토어 업데이트
          setTokens(newAccess, newRefresh);

          // 재발급 완료 후 대기 중이던 요청들 처리
          isRefreshing = false;
          onRefreshed(newAccess);

          // 현재 실패했던 요청 재시도 (헤더 업데이트)
          originalRequest.headers.Authorization = `Bearer ${newAccess}`;
          return apiClient(originalRequest);
        } catch (reissueError) {
          if (isSessionExpired) {
             return Promise.reject(reissueError);
          }
          isSessionExpired = true;
          // 재발급 실패 시 처리 (완전한 로그아웃)
          isRefreshing = false;
          refreshSubscribers = []; // 대기열 비우기
          
          localStorage.removeItem('auth-storage'); // zustand persist 기본 키 이름

          useAuthStore.getState().logout();
          alert('세션이 만료되었습니다. 다시 로그인해주세요.');
          window.location.replace('/login'); // replace가 history를 남기지 않아 더 깔끔함
          return Promise.reject(reissueError);
        }
      } else {
        // 이미 재발급 진행 중이라면 큐에 등록
        return new Promise((resolve) => {
          refreshSubscribers.push((token: string) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(apiClient(originalRequest));
          });
        });
      }
    }

    return Promise.reject(error);
  },
);