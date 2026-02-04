import { create } from 'zustand';

const PENDING_STORAGE_KEY = 'ocr_pending_requests';
const PENDING_TIMEOUT_MS = 5 * 60 * 1000; // 5분 타임아웃

// localStorage에 pending 요청 저장/복원
type PendingRequest = {
  id: string;
  studentId: number;
  studentName: string;
  startedAt: number;
};

const savePendingToStorage = (pending: PendingRequest[]) => {
  try {
    localStorage.setItem(PENDING_STORAGE_KEY, JSON.stringify(pending));
  } catch (e) {
    console.error('Failed to save pending OCR to localStorage', e);
  }
};

const loadPendingFromStorage = (): PendingRequest[] => {
  try {
    const data = localStorage.getItem(PENDING_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error('Failed to load pending OCR from localStorage', e);
    return [];
  }
};

const removePendingFromStorage = (id: string) => {
  const pending = loadPendingFromStorage().filter((p) => p.id !== id);
  savePendingToStorage(pending);
};

const addPendingToStorage = (req: PendingRequest) => {
  const pending = loadPendingFromStorage();
  pending.push(req);
  savePendingToStorage(pending);
};

export type OcrResultData = {
  draftId: number;
  draftContent: string;
  llmConfidence: number;
  needsReview: boolean;
  sentiment: string;
  imageViewUrl: string;
};

export type OcrStatus = {
  id: string; // 고유 ID
  studentId: number;
  studentName: string;
  status: 'pending' | 'completed' | 'error';
  result?: OcrResultData;
  error?: string;
  createdAt: number; // timestamp
};

interface OcrStore {
  // id -> OcrStatus (여러 개 지원)
  statuses: Map<string, OcrStatus>;

  // 새 OCR 요청 추가 (고유 ID 반환)
  addPending: (studentId: number, studentName: string) => string;

  // 백엔드에서 불러온 완료된 draft 추가
  addCompleted: (draft: {
    draftId: number;
    studentId: number;
    studentName: string;
    draftContent: string;
    llmConfidence: number;
    needsReview: boolean;
    sentiment: string;
    imageViewUrl: string;
    createdAt?: string;
  }) => void;

  // 상태 업데이트
  updateStatus: (id: string, update: Partial<OcrStatus>) => void;

  // 상태 삭제
  removeStatus: (id: string) => void;

  // 특정 학생의 모든 상태 조회
  getStatusesByStudent: (studentId: number) => OcrStatus[];

  // 특정 학생의 pending 개수
  getPendingCount: (studentId: number) => number;

  // 특정 학생의 completed 개수
  getCompletedCount: (studentId: number) => number;

  // localStorage에서 pending 요청 복원 (페이지 로드 시 호출)
  restorePendingFromStorage: () => void;

  // 전체 초기화
  clear: () => void;

  // UI만 초기화 (로그아웃 시 - localStorage는 유지)
  clearUIOnly: () => void;
}

export const useOcrStore = create<OcrStore>((set, get) => ({
  statuses: new Map(),

  addPending: (studentId, studentName) => {
    const id = `${studentId}_${Date.now()}`;
    const createdAt = Date.now();
    set((state) => {
      const next = new Map(state.statuses);
      next.set(id, {
        id,
        studentId,
        studentName,
        status: 'pending',
        createdAt,
      });
      return { statuses: next };
    });
    // localStorage에도 저장 (새로고침 시 복원용)
    addPendingToStorage({ id, studentId, studentName, startedAt: createdAt });
    return id;
  },

  addCompleted: (draft) => {
    // 백엔드에서 불러온 draft를 completed 상태로 추가
    // draftId 기반으로 중복 방지
    const id = `draft_${draft.draftId}`;
    set((state) => {
      const next = new Map(state.statuses);

      // 1. 같은 ID로 이미 있으면 스킵
      if (next.has(id)) return state;

      // 2. 다른 ID지만 같은 draftId를 가진 completed가 있으면 스킵
      const existingWithSameDraft = Array.from(next.values()).find(
        (s) => s.status === 'completed' && s.result?.draftId === draft.draftId
      );
      if (existingWithSameDraft) return state;

      next.set(id, {
        id,
        studentId: draft.studentId,
        studentName: draft.studentName,
        status: 'completed',
        result: {
          draftId: draft.draftId,
          draftContent: draft.draftContent,
          llmConfidence: draft.llmConfidence,
          needsReview: draft.needsReview,
          sentiment: draft.sentiment,
          imageViewUrl: draft.imageViewUrl,
        },
        createdAt: draft.createdAt ? new Date(draft.createdAt).getTime() : Date.now(),
      });
      return { statuses: next };
    });
  },

  updateStatus: (id, update) => {
    set((state) => {
      const next = new Map(state.statuses);
      const existing = next.get(id);
      if (existing) {
        next.set(id, { ...existing, ...update });
        // pending에서 다른 상태로 변경되면 localStorage에서 제거
        if (existing.status === 'pending' && update.status && update.status !== 'pending') {
          removePendingFromStorage(id);
        }
      }
      return { statuses: next };
    });
  },

  removeStatus: (id) => {
    set((state) => {
      const next = new Map(state.statuses);
      next.delete(id);
      return { statuses: next };
    });
    // localStorage에서도 제거
    removePendingFromStorage(id);
  },

  getStatusesByStudent: (studentId) => {
    return Array.from(get().statuses.values())
      .filter((s) => s.studentId === studentId)
      .sort((a, b) => b.createdAt - a.createdAt); // 최신순
  },

  getPendingCount: (studentId) => {
    return Array.from(get().statuses.values())
      .filter((s) => s.studentId === studentId && s.status === 'pending')
      .length;
  },

  getCompletedCount: (studentId) => {
    return Array.from(get().statuses.values())
      .filter((s) => s.studentId === studentId && s.status === 'completed')
      .length;
  },

  restorePendingFromStorage: () => {
    // localStorage에서 pending 요청 복원
    const pendingRequests = loadPendingFromStorage();
    if (pendingRequests.length === 0) return;

    const now = Date.now();

    set((state) => {
      const next = new Map(state.statuses);
      pendingRequests.forEach((req) => {
        // 타임아웃 체크: 5분 이상 지난 pending은 제거
        if (now - req.startedAt > PENDING_TIMEOUT_MS) {
          console.warn(`[OCR] Pending request timed out: ${req.id} (${req.studentName})`);
          removePendingFromStorage(req.id);
          return;
        }

        // 이미 store에 있으면 스킵 (백엔드에서 completed로 로드된 경우)
        // 같은 studentId의 completed가 있고 시간이 비슷하면 스킵
        const existingCompleted = Array.from(next.values()).find(
          (s) =>
            s.studentId === req.studentId &&
            s.status === 'completed' &&
            s.createdAt >= req.startedAt
        );
        if (existingCompleted) {
          // 백엔드에서 완료됨 -> localStorage에서 제거
          removePendingFromStorage(req.id);
          return;
        }

        // 아직 완료 안됨 -> 백엔드가 아직 처리 중일 수 있음
        // "서버 처리 확인 중" 상태로 표시 (pending으로 유지)
        next.set(req.id, {
          id: req.id,
          studentId: req.studentId,
          studentName: req.studentName,
          status: 'pending',
          createdAt: req.startedAt,
        });
        // localStorage는 유지 (폴링에서 완료 확인 후 제거)
      });
      return { statuses: next };
    });
  },

  clear: () => {
    set({ statuses: new Map() });
    // localStorage도 초기화
    savePendingToStorage([]);
  },

  clearUIOnly: () => {
    // UI(Zustand)만 초기화, localStorage는 유지
    // 로그아웃 시 토스트 안 보이게 하되, 다시 로그인하면 복원 가능
    set({ statuses: new Map() });
  },
}));
