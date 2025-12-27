import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Loader, PerspectiveCamera } from '@react-three/drei';
import { Model } from './Model';
import HandTracker from './HandTracker';
import ErrorBoundary from './ErrorBoundary';
import { sanitize, Safe } from '../utils/sanitize';

const SafePerspectiveCamera = sanitize(PerspectiveCamera);
const SafeEnvironment = sanitize(Environment);

const Experience = () => {
  return (
    <div className="w-full h-screen bg-neutral-950 text-white overflow-hidden relative selection:bg-white/20">
      
      <ErrorBoundary>
        <Canvas 
            dpr={[1, 1.5]}
            gl={{ antialias: true, toneMapping: 3 }}
            style={{ background: '#111' }}
        >
            <SafePerspectiveCamera makeDefault position={[0, 0, 3]} fov={50} />
            
            <SafeEnvironment preset="studio" />
            
            <Safe.ambientLight intensity={1} />
            <Safe.spotLight position={[10, 10, 10]} angle={0.15} penumbra={1} intensity={2} />
            <Safe.directionalLight position={[-5, 5, 5]} intensity={1} />

            <Suspense fallback={null}>
                <Model position={[0, 0, 0]} />
            </Suspense>
        </Canvas>
      </ErrorBoundary>
      
      <Loader 
        containerStyles={{ background: 'black' }}
        innerStyles={{ width: '40vw', height: '2px', background: '#333' }}
        barStyles={{ background: 'white', height: '100%' }}
        dataStyles={{ display: 'none' }}
      />

      <HandTracker />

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
