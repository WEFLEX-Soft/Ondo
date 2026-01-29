import { create } from 'zustand';

interface UiState {
  pageBgClass: string;
  setPageBgClass: (newClass: string) => void;
}

export const useUiStore = create<UiState>((set) => ({
  pageBgClass: 'bg-gray-50', // 기본 배경색
  setPageBgClass: (newClass: string) => set({ pageBgClass: newClass }),
}));