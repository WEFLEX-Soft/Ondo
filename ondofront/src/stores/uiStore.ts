import { create } from 'zustand';

interface UiState {
  pageBgClass: string;
  setPageBgClass: (newClass: string) => void;
}

export const useUiStore = create<UiState>((set) => ({
  pageBgClass: 'bg-gray-50',
  setPageBgClass: (newClass: string) => set({ pageBgClass: newClass }),
}));