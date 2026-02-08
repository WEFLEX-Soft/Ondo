import { apiClient } from './apiClient';

// API 및 WebSocket 기본 설정
const WEBSOCKET_URL = 'wss://i14a604.p.ssafy.io/signal';

// WebRTC 세션을 위한 HTTP API 함수들
/**
 * 서버에 새로운 미팅 룸 생성을 요청
 * @returns {Promise<string>} 생성된 룸의 ID
 */
export const createMeetingRoom = async (): Promise<string> => {
  try {
    const response = await apiClient.post('/meetings');
    return response.data; // 임시 반환
  } catch (error) {
    console.error('Error creating meeting room:', error);
    throw error;
  }
};

// 룸 참여 응답 데이터 타입을 정의
interface JoinRoomResponse {
  roomId: string;
  participants?: Array<{ id: string; name: string }>;
}

/**
 * 특정 미팅 룸에 참여를 요청
 * @param {string} roomId - 참여할 룸의 ID
 * @returns {Promise<JoinRoomResponse>} 룸 참여에 필요한 정보
 */
export const joinMeetingRoom = async (roomId: string): Promise<JoinRoomResponse> => {
  try {
    const response = await apiClient.get<JoinRoomResponse>(`/meetings/${roomId}`);
    return response.data;
  } catch (error) {
    console.error(`Error joining meeting room ${roomId}:`, error);
    throw error;
  }
};


// WebSocket을 이용한 시그널링 클라이언트

// 시그널링 메시지 타입 정의
interface SignalingMessage<T = Record<string, any>> {
  type: 'offer' | 'answer' | 'ice-candidate' | 'join' | 'leave';
  payload: T;
  senderId?: string;
  receiverId?: string;
}

class SignalingClient {
  private ws: WebSocket | null = null;
  private currentRoomId: string | null = null;
  
  // 외부에서 이벤트 핸들러를 등록하기 위한 콜백
  public onConnect: (() => void) | null = null;
  public onDisconnect: (() => void) | null = null;
  public onMessage: ((message: SignalingMessage) => void) | null = null;
  
  /**
   * WebSocket 서버에 연결
   * @param {string} roomId - 참여할 룸 ID
   */
  public connect(roomId: string) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN && this.currentRoomId === roomId) {
      console.log('Already connected to signaling server for this room.');
      return;
    }
    
    this.disconnect(); // 기존 연결이 있다면 끊기

    this.currentRoomId = roomId;
    
    // 실제 WebSocket 주소와 룸 ID를 조합하여 연결
    const fullWebSocketUrl = `${WEBSOCKET_URL}/${roomId}`; 
    
    this.ws = new WebSocket(fullWebSocketUrl);
    
    this.ws.onopen = () => {
      console.log('Signaling server connected');
      this.onConnect?.();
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
      // 에러 발생 시 연결을 종료
      this.disconnect();
    };
  }
  
  // WebSocket 연결을 종료
  public disconnect() {
    if (this.ws) {
      console.log('Disconnecting from signaling server.');
      this.ws.close();
    }
  }
  
  /**
   * 시그널링 메시지를 서버로 전송
   * @param {SignalingMessage} message - 전송할 메시지
   */
  public sendMessage<T>(message: SignalingMessage<T>) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    } else {
      console.error('WebSocket is not connected or not open.');
    }
  }
}

export const signalingClient = new SignalingClient();