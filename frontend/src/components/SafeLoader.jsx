import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const SafeLoader = ({ containerStyles, innerStyles, barStyles, dataStyles }) => {
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(false); // Start false, wait for onStart
  const progressRef = useRef(0);
  const rafRef = useRef(null);
  const lastEmittedRef = useRef(-1);

  useEffect(() => {
    const manager = THREE.DefaultLoadingManager;
    let timeout;

    // Handle Start
    manager.onStart = (url, itemsLoaded, itemsTotal) => {
        setActive(true);
        progressRef.current = 0;
        lastEmittedRef.current = -1;
        setProgress(0);
    };

    // Handle Load (Complete)
    manager.onLoad = () => {
       // Ensure we hit 100%
       setProgress(100);
       // Delay hiding to prevent flickering
       timeout = setTimeout(() => {
           setActive(false);
       }, 500);
    };

    // Handle Progress (Throttled)
    const onProgress = (url, loaded, total) => {
      const p = total ? Math.round((loaded / total) * 100) : 0;
      progressRef.current = p;
      
      // Throttle updates to animation frame
      if (rafRef.current === null) {
        rafRef.current = requestAnimationFrame(() => {
          rafRef.current = null;
          const next = progressRef.current;
          // Only update if changed
          if (next !== lastEmittedRef.current) {
            lastEmittedRef.current = next;
            setProgress(next);
          }
        });
      }
    };

    manager.onProgress = onProgress;

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (timeout) clearTimeout(timeout);
      // Clean up handlers
      manager.onProgress = undefined;
      manager.onStart = undefined;
      manager.onLoad = undefined;
    };
  }, []);

  if (!active) return null;

  return (
    <div style={{ ...defaultContainerStyles, ...containerStyles }}>
      <div style={{ ...defaultInnerStyles, ...innerStyles }}>
        <div 
            style={{ 
                ...defaultBarStyles, 
                ...barStyles, 
                width: `${progress}%`,
                transition: 'width 0.2s ease-out' 
            }} 
        />
      </div>
      <span style={{ ...defaultDataStyles, ...dataStyles }}>
        {progress.toFixed(0)}%
      </span>
    </div>
  );
};

const defaultContainerStyles = {
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  background: '#171717',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'opacity 0.3s ease',
  zIndex: 1000,
};

const defaultInnerStyles = {
  width: 100,
  height: 3,
  background: '#272727',
};

const defaultBarStyles = {
  height: 3,
  background: 'white',
};

const defaultDataStyles = {
  display: 'inline-block',
  position: 'absolute',
  top: '50%',
  marginTop: 20,
  fontFamily: 'monospace',
  fontSize: 12,
  color: '#f0f0f0',
};

export default SafeLoader;
