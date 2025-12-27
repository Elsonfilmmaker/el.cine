import { create } from 'zustand';

const useStore = create((set) => ({
  rotation: [0, 0, 0],
  scale: 1,
  isExploding: false,
  lightIntensity: 1.0, // Default value
  
  // Actions
  setRotation: (rot) => set({ rotation: rot }),
  setScale: (s) => set({ scale: s }),
  setExploding: (state) => set({ isExploding: state }),
  setLightIntensity: (intensity) => set({ lightIntensity: intensity }),
}));

export default useStore;
