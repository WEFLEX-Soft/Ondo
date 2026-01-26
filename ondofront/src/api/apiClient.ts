import axios from 'axios';
import { useAuthStore } from '../stores/authStore';

// 앱 전역에서 사용할 axios 인스턴스 생성
const apiClient = axios.create({
  baseURL: '/', // Vite 프록시를 사용하기 위해 상대 경로의 기본으로 설정
  headers: {
    'Content-Type': 'application/json',
  },
});

// Axios 요청 인터셉터 설정
apiClient.interceptors.request.use(
  (config) => {
    // zustand 스토어에서 토큰을 가져옵니다.
    const token = useAuthStore.getState().token;

    // 토큰이 존재하면 Authorization 헤더에 추가합니다.
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    // 요청 에러 처리
    return Promise.reject(error);
  }
);

export default apiClient;
