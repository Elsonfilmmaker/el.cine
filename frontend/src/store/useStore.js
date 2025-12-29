import { create } from 'zustand';

const useStore = create((set) => ({
  // Model state
  position: [0, -0.5, 0], // Default position (centered and slightly down)
  rotation: [0, 0, 0],
  scale: 1,
  isExploding: false,
  isPlaying: false, 
  
  // Environment state
  lightIntensity: 1.0, 
  envBrightness: 1.0, 
  
  // Actions
  setPosition: (pos) => set({ position: pos }),
  setRotation: (rot) => set({ rotation: rot }),
  setScale: (s) => set({ scale: s }),
  setExploding: (state) => set({ isExploding: state }),
  setIsPlaying: (playing) => set({ isPlaying: playing }),
  setLightIntensity: (intensity) => set({ lightIntensity: intensity }),
  setEnvBrightness: (brightness) => set({ envBrightness: brightness }),
}));

export default useStore;
