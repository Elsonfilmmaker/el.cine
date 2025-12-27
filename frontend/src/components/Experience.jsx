import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Loader, PerspectiveCamera } from '@react-three/drei';
import { Model } from './Model';
import HandTracker from './HandTracker';
import ErrorBoundary from './ErrorBoundary';

const Experience = () => {
  return (
    <div className="w-full h-screen bg-neutral-950 text-white overflow-hidden relative selection:bg-white/20">
      
      <ErrorBoundary>
        {/* 3D Canvas */}
        <Canvas 
            shadows 
            dpr={[1, 1.5]}
            gl={{ antialias: true, toneMapping: 3 }}
            style={{ background: '#111' }}
        >
            <PerspectiveCamera makeDefault position={[0, 0, 4]} fov={50} />
            
            {/* Lighting Environment */}
            <Environment preset="city" />
            
            <ambientLight intensity={0.5} />
            <spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />

            <Suspense fallback={null}>
            <Model position={[0, -0.5, 0]} />
            </Suspense>
        </Canvas>
      </ErrorBoundary>
      
      {/* Standard Loader Overlay from Drei */}
      <Loader 
        containerStyles={{ background: 'black' }}
        innerStyles={{ width: '40vw', height: '2px', background: '#333' }}
        barStyles={{ background: 'white', height: '100%' }}
        dataStyles={{ display: 'none' }}
      />

      {/* Hand Tracking Logic & UI */}
      <HandTracker />

      {/* Floating Instructions */}
      <div className="absolute top-10 left-10 pointer-events-none opacity-60">
        <h3 className="font-bold text-sm tracking-widest uppercase mb-2">Controls</h3>
        <ul className="space-y-1 text-xs font-mono">
            <li>• MOVE HAND → ROTATE</li>
            <li>• PINCH → ZOOM</li>
            <li>• SPREAD → SPIN</li>
        </ul>
      </div>

      <div className="absolute bottom-10 left-10 pointer-events-none">
        <h2 className="text-xl font-bold tracking-tighter">Vision Pro</h2>
        <p className="text-white/40 text-sm">Interactive 3D Preview</p>
      </div>

    </div>
  );
};

export default Experience;
