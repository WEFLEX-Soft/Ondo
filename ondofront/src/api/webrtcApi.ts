import axios from 'axios';
import type { AxiosInstance } from 'axios';

// =================================================================
// 1. API 및 WebSocket 기본 설정
// =================================================================

// 백엔드 API 서버의 기본 URL입니다. 이제 실제 주소로 업데이트되었습니다.
const API_BASE_URL = 'https://i14a604.p.ssafy.io/api';

// WebRTC 시그널링을 위한 WebSocket 서버 주소입니다.
// 실제 WebSocket 엔드포인트로 업데이트되었습니다. (https 도메인이므로 wss 사용)
const WEBSOCKET_URL = 'wss://i14a604.p.ssafy.io/signal';

// Axios 인스턴스를 생성하여 API 요청 시 재사용합니다.
// 인증 토큰이 필요한 경우, 여기서 헤더에 토큰을 추가하는 로직을 구현할 수 있습니다.
const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    // Authorization: `Bearer ${your_auth_token}` // 로그인 기능 연동 후 토큰 추가
  },
});

// =================================================================
// 2. WebRTC 세션을 위한 HTTP API 함수들
// =================================================================

/**
 * 서버에 새로운 미팅 룸 생성을 요청합니다.
 * @returns {Promise<string>} 생성된 룸의 ID
 */
export const createMeetingRoom = async (): Promise<string> => {
  try {
    // 백엔드의 룸 생성 API 엔드포인트로 요청을 보냅니다.
    // 여기서는 '/meetings' 라는 엔드포인트를 예시로 사용했습니다.
    const response = await apiClient.post('/meetings');
    
    // 백엔드 응답 형식에 맞춰 룸 ID를 반환하도록 수정해야 합니다.
    // 예: return response.data.roomId;
    return response.data; // 임시 반환
  } catch (error) {
    console.error('Error creating meeting room:', error);
    throw error;
  }
};

/**
 * 룸 참여 응답 데이터 타입을 정의합니다.
 * 백엔드 응답 형식에 따라 더 구체적으로 정의해야 합니다.
 */
interface JoinRoomResponse {
  roomId: string;
  // 다른 참여자 정보 등 필요에 따라 추가
  participants?: Array<{ id: string; name: string }>;
}

/**
 * 특정 미팅 룸에 참여를 요청합니다.
 * @param {string} roomId - 참여할 룸의 ID
 * @returns {Promise<JoinRoomResponse>} 룸 참여에 필요한 정보
 */
export const joinMeetingRoom = async (roomId: string): Promise<JoinRoomResponse> => {
  try {
    // 백엔드의 룸 참여 API 엔드포인트로 요청을 보냅니다.
    const response = await apiClient.get<JoinRoomResponse>(`/meetings/${roomId}`);
    
    // 룸에 이미 참여해 있는 다른 사용자 정보 등을 반환받을 수 있습니다.
    return response.data;
  } catch (error) {
    console.error(`Error joining meeting room ${roomId}:`, error);
    throw error;
  }
};


// =================================================================
// 3. WebSocket을 이용한 시그널링 클라이언트
// =================================================================

// 시그널링 메시지 타입 정의 (백엔드와 협의 필요)
interface SignalingMessage<T = Record<string, any>> { // payload 타입을 제네릭으로 개선
  type: 'offer' | 'answer' | 'ice-candidate' | 'join' | 'leave'; // 추가될 수 있는 타입
  payload: T;
  senderId?: string; // 메시지 발신자 ID
  receiverId?: string; // 메시지 수신자 ID (1:1 시그널링 시)
}

class SignalingClient {
  private ws: WebSocket | null = null;
  private currentRoomId: string | null = null;
  
  // 외부에서 이벤트 핸들러를 등록하기 위한 콜백들
  public onConnect: (() => void) | null = null;
  public onDisconnect: (() => void) | null = null;
  public onMessage: ((message: SignalingMessage) => void) | null = null;
  
  /**
   * WebSocket 서버에 연결합니다.
   * @param {string} roomId - 참여할 룸 ID
   */
  public connect(roomId: string) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN && this.currentRoomId === roomId) {
      console.log('Already connected to signaling server for this room.');
      return;
    }
    
    this.disconnect(); // 기존 연결이 있다면 끊기

    this.currentRoomId = roomId;
    
    // 실제 WebSocket 주소와 룸 ID를 조합하여 연결합니다.
    // 백엔드 설계에 따라 URL 형식이 달라질 수 있습니다.
    // 예: 'wss://i14a604.p.ssafy.io/signal/roomId' 또는 'wss://i14a604.p.ssafy.io/ws?roomId=roomId'
    const fullWebSocketUrl = `${WEBSOCKET_URL}/${roomId}`; 
    
    this.ws = new WebSocket(fullWebSocketUrl);
    
    this.ws.onopen = () => {
      console.log('Signaling server connected');
      this.onConnect?.();
      // 연결 후 서버에 'join' 메시지를 보낼 수도 있습니다.
      // this.sendMessage({ type: 'join', payload: { userId: 'YOUR_USER_ID' } });
    };
    
    this.ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data) as SignalingMessage;
        console.log('Received signaling message:', message);
        this.onMessage?.(message);
      } catch (e) {
        console.error('Failed to parse signaling message:', e);
      }
    };
    
    this.ws.onclose = () => {
      console.log('Signaling server disconnected');
      this.onDisconnect?.();
      this.ws = null;
      this.currentRoomId = null;
    };
    
    this.ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      // 에러 발생 시 연결을 종료할 수 있습니다.
      this.disconnect();
    };
  }
  
  /**
   * WebSocket 연결을 종료합니다.
   */
  public disconnect() {
    if (this.ws) {
      console.log('Disconnecting from signaling server.');
      this.ws.close();
    }
  }
  
  /**
   * 시그널링 메시지를 서버로 전송합니다.
   * @param {SignalingMessage} message - 전송할 메시지 (offer, answer, ice-candidate 등)
   */
  public sendMessage<T>(message: SignalingMessage<T>) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      console.error('WebSocket is not connected or not open.');
    }
  }
}

// SignalingClient 인스턴스를 생성하여 export합니다.
// 이를 통해 애플리케이션의 다른 부분에서는 이 하나의 인스턴스를 공유하여 사용하게 됩니다.
export const signalingClient = new SignalingClient();