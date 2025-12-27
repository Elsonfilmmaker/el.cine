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
    // Apple-style light background
    <div className="w-full h-screen bg-[#f5f5f7] text-[#1d1d1f] overflow-hidden relative selection:bg-black/10">
      
      <ErrorBoundary>
        <Canvas 
            dpr={[1, 1.5]}
            gl={{ antialias: true, toneMapping: 3 }}
            style={{ background: 'transparent' }}
        >
            <SafePerspectiveCamera makeDefault position={[0, 0, 3]} fov={50} />
            
            {/* Studio lighting for clean look */}
            <SafeEnvironment preset="studio" />
            
            <Safe.ambientLight intensity={0.8} />
            <Safe.spotLight 
                position={[10, 10, 10]} 
                angle={0.15} 
                penumbra={1} 
                intensity={1} 
                castShadow 
                shadow-mapSize={[1024, 1024]}
            />
            {/* Fill light from the other side */}
            <Safe.directionalLight position={[-5, 5, -5]} intensity={0.5} />

            <Suspense fallback={null}>
                <Model position={[0, 0, 0]} />
            </Suspense>
        </Canvas>
      </ErrorBoundary>
      
      <Loader 
        containerStyles={{ background: '#f5f5f7' }}
        innerStyles={{ width: '40vw', height: '2px', background: '#e5e5e5' }}
        barStyles={{ background: '#1d1d1f', height: '100%' }}
        dataStyles={{ display: 'none' }}
      />

      <HandTracker />

      <div className="absolute top-10 left-10 pointer-events-none opacity-60">
        <h3 className="font-bold text-sm tracking-widest uppercase mb-2">Controls</h3>
        <ul className="space-y-1 text-xs font-mono text-gray-500">
            <li>• MOVE HAND → ROTATE</li>
            <li>• PINCH → ZOOM</li>
            <li>• SPREAD → SPIN</li>
        </ul>
      </div>

      <div className="absolute bottom-10 left-10 pointer-events-none">
        <h2 className="text-xl font-bold tracking-tighter">Vision Pro</h2>
        <p className="text-gray-500 text-sm">Interactive 3D Preview</p>
      </div>

    </div>
  );
};

export default Experience;
