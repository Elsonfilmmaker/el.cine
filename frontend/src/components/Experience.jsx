import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Loader, PerspectiveCamera } from '@react-three/drei';
// import { Model } from './Model';
import HandTracker from './HandTracker';

const Experience = () => {
  return (
    <div className="w-full h-screen bg-neutral-950 text-white overflow-hidden relative selection:bg-white/20">
      
      {/* 3D Canvas */}
      <Canvas 
        shadows 
        dpr={[1, 1.5]}
        gl={{ antialias: true, toneMapping: 3 }}
        style={{ background: '#333' }}
      >
         <PerspectiveCamera makeDefault position={[0, 0, 4]} fov={50} />
         
         {/* Lighting Environment */}
         <Environment preset="city" />
         
         <ambientLight intensity={0.5} />
         <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />

         <mesh position={[0, 0, 0]}>
            <boxGeometry />
            <meshStandardMaterial color="orange" />
         </mesh>
      </Canvas>
      
      {/* Hand Tracking Logic & UI */}
      <HandTracker />

      <div className="absolute bottom-10 left-10 pointer-events-none">
        <h2 className="text-xl font-bold tracking-tighter">Debug Mode</h2>
      </div>

    </div>
  );
};

export default Experience;
