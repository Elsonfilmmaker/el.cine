import React from 'react';
import { Grid, Sparkles } from '@react-three/drei';
import { sanitize, Safe } from '../utils/sanitize';

// Sanitize functional components from Drei to strip injected debug props
const SafeGrid = sanitize(Grid);
const SafeSparkles = sanitize(Sparkles);

export const SurroundingSpace = () => {
  return (
    <Safe.group>
      {/* Floor Grid - Infinite looking */}
      <SafeGrid 
        position={[0, -1.2, 0]} 
        args={[20, 20]} 
        cellSize={0.5} 
        cellThickness={0.5} 
        cellColor="#e5e5e5" 
        sectionSize={2} 
        sectionThickness={1} 
        sectionColor="#d4d4d4" 
        fadeDistance={15} 
        infiniteGrid 
      />

      {/* Subtle floating particles for depth */}
      <SafeSparkles 
        count={50} 
        scale={8} 
        size={2} 
        speed={0.2} 
        opacity={0.3} 
        color="#888888"
      />

      {/* Large enclosing wireframe sphere */}
      <Safe.mesh scale={10}>
        <Safe.sphereGeometry args={[1, 32, 32]} />
        <Safe.meshBasicMaterial color="#f0f0f0" wireframe transparent opacity={0.1} />
      </Safe.mesh>
    </Safe.group>
  );
};
