import axios from 'axios';

// const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

// 앱 전역에서 사용할 axios 인스턴스 생성
export const apiClient = axios.create({
  baseURL: '/api/v1',
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // 쿠키를 포함한 요청을 위해 설정
});

// Axios 요청 인터셉터 설정
apiClient.interceptors.request.use(
  (config) => {
    // 스토어를 거치지 않고 localStorage에서 직접 토큰을 꺼냅니다.
    // (Zustand persist 미들웨어가 'auth-storage' 키로 저장합니다)
    const storage = localStorage.getItem('auth-storage');

    if (storage) {
      try {
        const parsed = JSON.parse(storage);
        // authStore.ts에 정의한 상태 변수명인 'accessToken'을 사용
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

// [응답 인터셉터]
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // 401 에러 발생 시 로그아웃 처리
      // 스토어 함수를 직접 부르는 대신 저장소만 비우고 이동
      localStorage.removeItem('auth-storage');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);
