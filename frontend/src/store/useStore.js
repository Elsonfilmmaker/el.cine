import { create } from 'zustand';

const useStore = create((set) => ({
  rotation: [0, 0, 0],
  scale: 1,
  isExploding: false,
  lightIntensity: 1.0, 
  envBrightness: 1.0, // New state for environment brightness
  
  // Actions
  setRotation: (rot) => set({ rotation: rot }),
  setScale: (s) => set({ scale: s }),
  setExploding: (state) => set({ isExploding: state }),
  setLightIntensity: (intensity) => set({ lightIntensity: intensity }),
  setEnvBrightness: (brightness) => set({ envBrightness: brightness }),
}));

export default useStore;
