import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Loader, PerspectiveCamera } from '@react-three/drei';
import { Model } from './Model';
import { SurroundingSpace } from './SurroundingSpace';
import HandTracker from './HandTracker';
import ErrorBoundary from './ErrorBoundary';
import { sanitize, Safe } from '../utils/sanitize';
import useStore from '../store/useStore';
import { Slider } from './ui/slider';

const SafePerspectiveCamera = sanitize(PerspectiveCamera);
const SafeEnvironment = sanitize(Environment);

const Experience = () => {
  // OPTIMIZATION: Use selector to avoid re-rendering on every rotation/scale update
  // Only re-render when lightIntensity changes
  const lightIntensity = useStore((state) => state.lightIntensity);
  const setLightIntensity = useStore((state) => state.setLightIntensity);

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
            <SafeEnvironment preset="studio" environmentIntensity={lightIntensity} />
            
            <Safe.ambientLight intensity={0.8 * lightIntensity} />
            <Safe.spotLight 
                position={[10, 10, 10]} 
                angle={0.15} 
                penumbra={1} 
                intensity={1 * lightIntensity} 
                castShadow 
                shadow-mapSize={[1024, 1024]}
            />
            {/* Fill light from the other side */}
            <Safe.directionalLight position={[-5, 5, -5]} intensity={0.5 * lightIntensity} />

            {/* Fixed Environment Space */}
            <SurroundingSpace />

            {/* Interactive Model */}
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

      {/* Controls Overlay */}
      <div className="absolute top-10 left-10 pointer-events-none opacity-60">
        <h3 className="font-bold text-sm tracking-widest uppercase mb-2">Controls</h3>
        <ul className="space-y-1 text-xs font-mono text-gray-500">
            <li>• MOVE HAND → ROTATE</li>
            <li>• PINCH → ZOOM</li>
            <li>• SPREAD → SPIN</li>
        </ul>
      </div>

      {/* Lighting Control */}
      <div className="absolute top-10 right-10 w-64 pointer-events-auto bg-white/50 backdrop-blur-md p-4 rounded-2xl shadow-sm border border-white/20">
        <div className="flex justify-between items-center mb-2">
            <h3 className="font-bold text-xs tracking-widest uppercase text-gray-500">Lighting</h3>
            <span className="text-xs font-mono text-gray-400">{Math.round(lightIntensity * 100)}%</span>
        </div>
        <Slider 
            defaultValue={[1]} 
            max={2} 
            step={0.1} 
            value={[lightIntensity]}
            onValueChange={(val) => setLightIntensity(val[0])}
            className="w-full"
        />
      </div>

      <div className="absolute bottom-10 left-10 pointer-events-none">
        <h2 className="text-xl font-bold tracking-tighter">Vision Pro</h2>
        <p className="text-gray-500 text-sm">Interactive 3D Preview</p>
      </div>

    </div>
  );
};

export default Experience;
