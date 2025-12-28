import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Loader, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, N8AO } from '@react-three/postprocessing';
import { Model } from './Model';
import { SurroundingSpace } from './SurroundingSpace';
import HandTracker from './HandTracker';
import ErrorBoundary from './ErrorBoundary';
import { sanitize, Safe } from '../utils/sanitize';
import useStore from '../store/useStore';
import { Slider } from './ui/slider';
import { Button } from './ui/button';
import { Play, Pause } from 'lucide-react';

const SafePerspectiveCamera = sanitize(PerspectiveCamera);
const SafeEnvironment = sanitize(Environment);
const SafeEffectComposer = sanitize(EffectComposer);
const SafeN8AO = sanitize(N8AO);

// Define static props outside component
const MODEL_POSITION = [0, 0, 0];

const Experience = () => {
  const lightIntensity = useStore((state) => state.lightIntensity);
  const setLightIntensity = useStore((state) => state.setLightIntensity);
  const envBrightness = useStore((state) => state.envBrightness);
  const setEnvBrightness = useStore((state) => state.setEnvBrightness);
  const isPlaying = useStore((state) => state.isPlaying);
  const setIsPlaying = useStore((state) => state.setIsPlaying);

  const getBgColor = (b) => {
      const v = Math.round(26 + (245 - 26) * b);
      return `rgb(${v}, ${v}, ${v})`; 
  };

  return (
    <div 
        className="w-full h-screen text-[#1d1d1f] overflow-hidden relative selection:bg-black/10 transition-colors duration-300"
        style={{ backgroundColor: getBgColor(envBrightness) }}
    >
      
      <ErrorBoundary>
        <Canvas 
            shadows="soft"
            dpr={[1, 1.5]}
            gl={{ antialias: false, toneMapping: 3, powerPreference: "high-performance" }} 
            style={{ background: 'transparent' }}
        >
            <SafePerspectiveCamera makeDefault position={[0, 0, 3]} fov={50} />
            
            <SafeEnvironment preset="studio" environmentIntensity={lightIntensity} />
            
            <Safe.ambientLight intensity={0.5 * lightIntensity} />
            
            <Safe.spotLight 
                position={[5, 10, 5]} 
                angle={0.3} 
                penumbra={1} 
                intensity={2 * lightIntensity} 
                castShadow 
                shadow-mapSize={[1024, 1024]} // Kept reasonable
                shadow-bias={-0.0001}
                shadow-radius={10}
            />
            
            <Safe.directionalLight position={[-5, 5, -5]} intensity={0.5 * lightIntensity} />

            <SurroundingSpace />

            <Suspense fallback={null}>
                <Model position={MODEL_POSITION} />
            </Suspense>

            {/* Optimized Post-processing */}
            <SafeEffectComposer disableNormalPass={false} frameBufferType={0}> {/* HalfFloatType = 0 if imported? Let's rely on default */}
                <SafeN8AO 
                    color="black"
                    aoRadius={0.5} 
                    intensity={3} 
                    distanceFalloff={2} 
                    screenSpaceRadius={true}
                    halfRes={true} // CRITICAL: Significant performance boost
                    quality="medium" // CRITICAL: Reduced from "high" to fix lag
                />
            </SafeEffectComposer>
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
        <h3 className="font-bold text-sm tracking-widest uppercase mb-2" style={{ color: envBrightness < 0.5 ? 'white' : '#6b7280' }}>Controls</h3>
        <ul className="space-y-1 text-xs font-mono" style={{ color: envBrightness < 0.5 ? '#9ca3af' : '#6b7280' }}>
            <li>• MOVE HAND → ROTATE</li>
            <li>• PINCH → ZOOM</li>
            <li>• SPREAD → SPIN</li>
        </ul>
      </div>

      {/* Settings Panel */}
      <div className="absolute top-10 right-10 w-64 pointer-events-auto bg-white/50 backdrop-blur-md p-4 rounded-2xl shadow-sm border border-white/20">
        
        {/* Animation Toggle */}
        <div className="flex items-center justify-between mb-6">
            <h3 className="font-bold text-xs tracking-widest uppercase text-gray-500">Animation</h3>
            <Button 
                variant="outline" 
                size="sm" 
                onClick={() => setIsPlaying(!isPlaying)}
                className="h-8 gap-2 bg-white/50 hover:bg-white"
            >
                {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
                {isPlaying ? 'Pause' : 'Play'}
            </Button>
        </div>

        {/* Light Slider */}
        <div className="flex justify-between items-center mb-2">
            <h3 className="font-bold text-xs tracking-widest uppercase text-gray-500">Model Light</h3>
            <span className="text-xs font-mono text-gray-400">{Math.round(lightIntensity * 100)}%</span>
        </div>
        <Slider 
            defaultValue={[1]} 
            max={2} 
            step={0.1} 
            value={[lightIntensity]}
            onValueChange={(val) => setLightIntensity(val[0])}
            className="w-full mb-6"
        />

        {/* Environment Slider */}
        <div className="flex justify-between items-center mb-2">
            <h3 className="font-bold text-xs tracking-widest uppercase text-gray-500">Space Brightness</h3>
            <span className="text-xs font-mono text-gray-400">{Math.round(envBrightness * 100)}%</span>
        </div>
        <Slider 
            defaultValue={[1]} 
            max={1} 
            step={0.05} 
            value={[envBrightness]}
            onValueChange={(val) => setEnvBrightness(val[0])}
            className="w-full"
        />
      </div>

      <div className="absolute bottom-10 left-10 pointer-events-none">
        <h2 className="text-xl font-bold tracking-tighter" style={{ color: envBrightness < 0.5 ? 'white' : '#1d1d1f' }}>Vision Pro</h2>
        <p className="text-sm" style={{ color: envBrightness < 0.5 ? '#9ca3af' : '#6b7280' }}>Interactive 3D Preview</p>
      </div>

    </div>
  );
};

export default Experience;
