import { create } from 'zustand';

const useStore = create((set) => ({
  rotation: [0, 0, 0],
  scale: 1,
  isExploding: false,
  
  // Actions
  setRotation: (rot) => set({ rotation: rot }),
  setScale: (s) => set({ scale: s }),
  setExploding: (state) => set({ isExploding: state }),
}));

export default useStore;
