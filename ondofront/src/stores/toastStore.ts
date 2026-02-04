import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'info' | 'loading';

interface Toast {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

interface ToastStore {
  toasts: Toast[];
  addToast: (toast: Omit<Toast, 'id'>) => string;
  removeToast: (id: string) => void;
  updateToast: (id: string, updates: Partial<Omit<Toast, 'id'>>) => void;
  clear: () => void;
}

export const useToastStore = create<ToastStore>((set, get) => ({
  toasts: [],

  addToast: (toast) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2)}`;
    const newToast: Toast = { ...toast, id };

    set((state) => ({ toasts: [...state.toasts, newToast] }));

    // 자동 제거 (loading 타입이 아닐 경우)
    if (toast.type !== 'loading') {
      const duration = toast.duration ?? 3000;
      setTimeout(() => {
        get().removeToast(id);
      }, duration);
    }

    return id;
  },

  removeToast: (id) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  },

  updateToast: (id, updates) => {
    set((state) => ({
      toasts: state.toasts.map((t) => (t.id === id ? { ...t, ...updates } : t)),
    }));

    // loading에서 다른 타입으로 변경 시 자동 제거
    if (updates.type && updates.type !== 'loading') {
      const duration = updates.duration ?? 3000;
      setTimeout(() => {
        get().removeToast(id);
      }, duration);
    }
  },

  clear: () => {
    set({ toasts: [] });
  },
}));

// 편의 함수
export const toast = {
  success: (message: string, duration?: number) =>
    useToastStore.getState().addToast({ type: 'success', message, duration }),
  error: (message: string, duration?: number) =>
    useToastStore.getState().addToast({ type: 'error', message, duration }),
  info: (message: string, duration?: number) =>
    useToastStore.getState().addToast({ type: 'info', message, duration }),
  loading: (message: string) =>
    useToastStore.getState().addToast({ type: 'loading', message }),
  dismiss: (id: string) => useToastStore.getState().removeToast(id),
  update: (id: string, updates: Partial<Omit<Toast, 'id'>>) =>
    useToastStore.getState().updateToast(id, updates),
};
