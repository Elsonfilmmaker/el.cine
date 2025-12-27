import React from 'react';
import { Grid, Sparkles } from '@react-three/drei';
import { sanitize, Safe } from '../utils/sanitize';
import useStore from '../store/useStore';

// Sanitize functional components from Drei
const SafeGrid = sanitize(Grid);
const SafeSparkles = sanitize(Sparkles);

export const SurroundingSpace = () => {
  const envBrightness = useStore((state) => state.envBrightness);

  // Adjust colors based on brightness
  // Base gray is #e5e5e5 (229). We multiply by brightness.
  // Simple approach: Opacity control is often cleaner for "dimming" a grid than color shifting in R3F,
  // but let's try to map brightness to opacity/color.
  
  return (
    <Safe.group>
      {/* Floor Grid 
          Position: -1.2 (Moved down slightly to allow shadows at -1.19)
      */}
      <SafeGrid 
        position={[0, -1.2, 0]} 
        args={[20, 20]} 
        cellSize={0.5} 
        cellThickness={0.5} 
        cellColor="#888888" // Darker base, controlled by opacity
        sectionSize={2} 
        sectionThickness={1} 
        sectionColor="#666666" 
        fadeDistance={15} 
        infiniteGrid 
        // Fade out as brightness decreases
        opacity={0.5 * envBrightness}
        transparent
      />

      {/* Subtle floating particles */}
      <SafeSparkles 
        count={50} 
        scale={8} 
        size={2} 
        speed={0.2} 
        opacity={0.3 * envBrightness} 
        color="#888888"
      />

      {/* Large enclosing wireframe sphere - dimming */}
      <Safe.mesh scale={10}>
        <Safe.sphereGeometry args={[1, 32, 32]} />
        <Safe.meshBasicMaterial 
            color="#f0f0f0" 
            wireframe 
            transparent 
            opacity={0.1 * envBrightness} 
        />
      </Safe.mesh>
    </Safe.group>
  );
};
