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
import { Button } from './ui/button';
import { Play, Pause, Box, Sidebar, LayoutTemplate, Monitor } from 'lucide-react';

const SafePerspectiveCamera = sanitize(PerspectiveCamera);
const SafeEnvironment = sanitize(Environment);

// Define static props outside component
const MODEL_POSITION = [0, 0, 0];

const Experience = () => {
  const lightIntensity = useStore((state) => state.lightIntensity);
  const setLightIntensity = useStore((state) => state.setLightIntensity);
  const envBrightness = useStore((state) => state.envBrightness);
  const setEnvBrightness = useStore((state) => state.setEnvBrightness);
  const isPlaying = useStore((state) => state.isPlaying);
  const setIsPlaying = useStore((state) => state.setIsPlaying);
  const setRotation = useStore((state) => state.setRotation);
  
  // Position Control
  const position = useStore((state) => state.position);
  const setPosition = useStore((state) => state.setPosition);

  // Rotation Sensitivity
  const rotationSensitivity = useStore((state) => state.rotationSensitivity);
  const setRotationSensitivity = useStore((state) => state.setRotationSensitivity);

  const getBgColor = (b) => {
      const v = Math.round(26 + (245 - 26) * b);
      return `rgb(${v}, ${v}, ${v})`; 
  };

  const textColor = envBrightness < 0.5 ? 'white' : '#1d1d1f';
  const subTextColor = envBrightness < 0.5 ? '#9ca3af' : '#6b7280';
  const buttonVariant = envBrightness < 0.5 ? "secondary" : "outline";

  const setView = (view) => {
      switch(view) {
          case 'front': setRotation([0, 0, 0]); break;
          case 'side': setRotation([0, -Math.PI / 2, 0]); break;
          case 'top': setRotation([Math.PI / 2, 0, 0]); break;
          case 'iso': setRotation([Math.PI / 8, -Math.PI / 4, 0]); break;
          default: break;
      }
  };

  const updatePosition = (index, value) => {
      const newPos = [...position];
      newPos[index] = value;
      setPosition(newPos);
  };

  return (
    <div 
        className="w-full h-screen text-[#1d1d1f] overflow-hidden relative selection:bg-black/10 transition-colors duration-300"
        style={{ backgroundColor: getBgColor(envBrightness) }}
    >
      
      {/* 
        Background Branding (Centered behind model) 
        z-0 ensures it stays behind the Canvas (which defaults to z-0 but DOM order matters, 
        so we place it first, or use explicit z-index if needed.
        Actually R3F Canvas usually creates a canvas element. 
        If we want the text BEHIND the 3D model, the text must be in the DOM *behind* the canvas?
        No, the Canvas background is transparent. The model is drawn ON the canvas.
        So the text needs to be in a div that is visually behind the canvas.
        Standard stacking: The container div has the background color.
        We place the Branding div absolute inset-0.
        Then the Canvas absolute inset-0 (or w-full h-full).
        If Canvas has z-index higher than Branding, model covers text. Correct.
      */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none select-none z-0 opacity-100">
         {/* Apple-style typography: Clean, balanced, slight transparency for 'watermark' feel if desired, or crisp if 'hero' */}
         <div className="flex flex-col items-center gap-6 transform translate-y-[-20px]"> {/* Offset slightly up to center visually with model */}
            <img 
                src="/logo.png" 
                alt="el.cine" 
                className="w-24 h-auto object-contain mix-blend-difference" 
                style={{ 
                    filter: envBrightness < 0.5 ? 'invert(1) brightness(2)' : 'none',
                    opacity: 0.9 
                }} 
            />
            <div className="flex flex-col items-center gap-1">
                <span className="text-xs font-semibold tracking-[0.2em] uppercase opacity-60" style={{ color: textColor }}>
                    Experience
                </span>
                <h1 className="text-3xl md:text-4xl font-medium tracking-tight" style={{ color: textColor }}>
                    Designed by el.cine
                </h1>
            </div>
         </div>
      </div>

      <ErrorBoundary>
        <Canvas 
            shadows="soft"
            dpr={[1, 1.5]}
            gl={{ antialias: true, toneMapping: 3 }}
            style={{ background: 'transparent', position: 'absolute', top: 0, left: 0, zIndex: 10 }}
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
                shadow-mapSize={[1024, 1024]} 
                shadow-bias={-0.0001}
                shadow-radius={10}
            />
            
            <Safe.directionalLight position={[-5, 5, -5]} intensity={0.5 * lightIntensity} />

            <SurroundingSpace />

            <Suspense fallback={null}>
                <Model position={MODEL_POSITION} />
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

      {/* Controls Overlay (Moved down) */}
      <div className="absolute top-10 left-10 pointer-events-none opacity-60 z-20">
        <h3 className="font-bold text-sm tracking-widest uppercase mb-2" style={{ color: subTextColor }}>Controls</h3>
        <ul className="space-y-1 text-xs font-mono" style={{ color: subTextColor }}>
            <li>• MOVE HAND → ROTATE</li>
            <li>• PINCH → ZOOM</li>
            <li>• SPREAD → SPIN</li>
        </ul>
      </div>

      {/* View Selector Dock */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 pointer-events-auto z-20">
        <div className="flex items-center gap-2 p-2 rounded-full border border-white/20 shadow-lg backdrop-blur-md bg-white/10">
            <Button variant={buttonVariant} size="icon" onClick={() => setView('front')} title="Front View" className="rounded-full w-10 h-10">
                <Monitor className="h-4 w-4" />
            </Button>
            <Button variant={buttonVariant} size="icon" onClick={() => setView('side')} title="Side View" className="rounded-full w-10 h-10">
                <Sidebar className="h-4 w-4" />
            </Button>
            <Button variant={buttonVariant} size="icon" onClick={() => setView('top')} title="Top View" className="rounded-full w-10 h-10">
                <LayoutTemplate className="h-4 w-4" />
            </Button>
            <Button variant={buttonVariant} size="icon" onClick={() => setView('iso')} title="ISO View" className="rounded-full w-10 h-10">
                <Box className="h-4 w-4" />
            </Button>
        </div>
      </div>

      {/* Settings Panel */}
      <div className="absolute top-10 right-10 w-64 pointer-events-auto bg-white/50 backdrop-blur-md p-4 rounded-2xl shadow-sm border border-white/20 max-h-[80vh] overflow-y-auto z-20">
        
        {/* Animation */}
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

        {/* Hand Sensitivity */}
        <div className="mb-6">
            <div className="flex justify-between items-center mb-2">
                <h3 className="font-bold text-xs tracking-widest uppercase text-gray-500">Hand Sensitivity</h3>
                <span className="text-xs font-mono text-gray-400">{rotationSensitivity.toFixed(1)}x</span>
            </div>
            <Slider 
                defaultValue={[1]} 
                max={3} 
                step={0.1} 
                min={0.1}
                value={[rotationSensitivity]}
                onValueChange={(val) => setRotationSensitivity(val[0])}
                className="w-full"
            />
        </div>

        {/* Position Control */}
        <div className="mb-6 space-y-4">
            <h3 className="font-bold text-xs tracking-widest uppercase text-gray-500 mb-2">Position</h3>
            
            <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                    <span>X</span><span>{position[0].toFixed(2)}</span>
                </div>
                <Slider 
                    defaultValue={[0]} min={-3} max={3} step={0.1} 
                    value={[position[0]]} 
                    onValueChange={(val) => updatePosition(0, val[0])} 
                />
            </div>
            
            <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                    <span>Y</span><span>{position[1].toFixed(2)}</span>
                </div>
                <Slider 
                    defaultValue={[-0.5]} min={-3} max={3} step={0.1} 
                    value={[position[1]]} 
                    onValueChange={(val) => updatePosition(1, val[0])} 
                />
            </div>

            <div className="space-y-1">
                <div className="flex justify-between text-[10px] text-gray-400 font-mono">
                    <span>Z</span><span>{position[2].toFixed(2)}</span>
                </div>
                <Slider 
                    defaultValue={[0]} min={-5} max={2} step={0.1} 
                    value={[position[2]]} 
                    onValueChange={(val) => updatePosition(2, val[0])} 
                />
            </div>
        </div>

        {/* Lighting */}
        <div className="flex justify-between items-center mb-2">
            <h3 className="font-bold text-xs tracking-widest uppercase text-gray-500">Model Light</h3>
            <span className="text-xs font-mono text-gray-400">{Math.round(lightIntensity * 100)}%</span>
        </div>
        <Slider 
            defaultValue={[1]} max={2} step={0.1} 
            value={[lightIntensity]}
            onValueChange={(val) => setLightIntensity(val[0])}
            className="w-full mb-6"
        />

        {/* Environment */}
        <div className="flex justify-between items-center mb-2">
            <h3 className="font-bold text-xs tracking-widest uppercase text-gray-500">Space Brightness</h3>
            <span className="text-xs font-mono text-gray-400">{Math.round(envBrightness * 100)}%</span>
        </div>
        <Slider 
            defaultValue={[1]} max={1} step={0.05} 
            value={[envBrightness]}
            onValueChange={(val) => setEnvBrightness(val[0])}
            className="w-full"
        />
      </div>

      <div className="absolute bottom-10 left-10 pointer-events-none z-20">
        <h2 className="text-xl font-bold tracking-tighter" style={{ color: textColor }}>Vision Pro</h2>
        <p className="text-sm" style={{ color: subTextColor }}>Interactive 3D Preview</p>
      </div>

    </div>
  );
};

export default Experience;
