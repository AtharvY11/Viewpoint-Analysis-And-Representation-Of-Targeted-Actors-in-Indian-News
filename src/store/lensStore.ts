import { create } from 'zustand';

interface LensState {
  activeEntity: string | null;
  hoveredSpanIndex: number | null;
  setActiveEntity: (entity: string | null) => void;
  setHoveredSpanIndex: (index: number | null) => void;
  clearLens: () => void;
}

export const useLensStore = create<LensState>((set) => ({
  activeEntity: null,
  hoveredSpanIndex: null,
  setActiveEntity: (entity) => set({ activeEntity: entity }),
  setHoveredSpanIndex: (index) => set({ hoveredSpanIndex: index }),
  clearLens: () => set({ activeEntity: null, hoveredSpanIndex: null }),
}));
