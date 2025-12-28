import React from 'react';
import { Grid, Sparkles } from '@react-three/drei';
import { sanitize, Safe } from '../utils/sanitize';
import useStore from '../store/useStore';

// Sanitize functional components from Drei
const SafeGrid = sanitize(Grid);
const SafeSparkles = sanitize(Sparkles);

export const SurroundingSpace = () => {
  const envBrightness = useStore((state) => state.envBrightness);

  return (
    <Safe.group>
      {/* Floor Grid - Pushed slightly down (-1.21) to allow shadow plane to sit on top (-1.2) */}
      <SafeGrid 
        position={[0, -1.21, 0]} 
        args={[20, 20]} 
        cellSize={0.5} 
        cellThickness={0.5} 
        cellColor="#888888" 
        sectionSize={2} 
        sectionThickness={1} 
        sectionColor="#666666" 
        fadeDistance={15} 
        infiniteGrid 
        opacity={0.5 * envBrightness}
        transparent
      />

      {/* 
        Shadow Receiver Plane - The "Fixed Ground"
        Positioned at -1.2 (slightly above grid at -1.21)
        Uses shadowMaterial to only render the shadow itself (transparent otherwise).
      */}
      <Safe.mesh 
        rotation={[-Math.PI / 2, 0, 0]} 
        position={[0, -1.2, 0]} 
        receiveShadow
      >
        <Safe.planeGeometry args={[50, 50]} />
        {/* Low opacity black for a soft, realistic shadow */}
        <Safe.shadowMaterial transparent opacity={0.2} color="black" />
      </Safe.mesh>

      {/* Subtle floating particles */}
      <SafeSparkles 
        count={50} 
        scale={8} 
        size={2} 
        speed={0.2} 
        opacity={0.3 * envBrightness} 
        color="#888888"
      />

      {/* Large enclosing wireframe sphere */}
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
