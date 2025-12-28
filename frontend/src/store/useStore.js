import { create } from 'zustand';

const useStore = create((set) => ({
  rotation: [0, 0, 0],
  scale: 1,
  isExploding: false,
  isPlaying: false, // New state for model animation
  lightIntensity: 1.0, 
  envBrightness: 1.0, 
  
  // Actions
  setRotation: (rot) => set({ rotation: rot }),
  setScale: (s) => set({ scale: s }),
  setExploding: (state) => set({ isExploding: state }),
  setIsPlaying: (playing) => set({ isPlaying: playing }),
  setLightIntensity: (intensity) => set({ lightIntensity: intensity }),
  setEnvBrightness: (brightness) => set({ envBrightness: brightness }),
}));

export default useStore;
