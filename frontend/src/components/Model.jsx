import React, { useRef, useEffect, useMemo } from 'react';
import { useGLTF, useAnimations, ContactShadows } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import useStore from '../store/useStore';
import * as THREE from 'three';
import { Safe, sanitize } from '../utils/sanitize';

const SafeContactShadows = sanitize(ContactShadows);

// Wrap in React.memo to prevent re-renders when parent (Experience) updates UI/Lighting
export const Model = React.memo(function Model({ position, rotation, scale, ...rest }) {
  const group = useRef();
  
  // Zustand State (Transient where possible)
  const isPlaying = useStore((state) => state.isPlaying);
  
  // Base position y to oscillate around
  const baseY = position?.[1] || 0;

  // Load the GLTF safely
  const { scene, animations } = useGLTF('/models/vision-pro.gltf', true);
  
  // Extract animations
  const { actions, names } = useAnimations(animations, group);

  // Auto-scaling logic
  useEffect(() => {
    if (scene) {
        scene.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true;
            }
        });

        const box = new THREE.Box3().setFromObject(scene);
        const size = box.getSize(new THREE.Vector3());
        
        const maxDim = Math.max(size.x, size.y, size.z);
        
        if (maxDim > 20) {
            const s = 2 / maxDim; 
            scene.scale.setScalar(s);
        } else if (maxDim < 0.2) {
            const s = 2 / maxDim;
            scene.scale.setScalar(s);
        }
    }
  }, [scene]);

  // Handle Animation Playback
  useEffect(() => {
      if (!actions || names.length === 0) return;

      names.forEach(name => {
          const action = actions[name];
          if (isPlaying) {
              // Only play if not already running to prevent jitter on re-renders (double safety)
              if (!action.isRunning()) {
                  action.reset().fadeIn(0.5).play();
              }
          } else {
              action.fadeOut(0.5);
          }
      });
  }, [isPlaying, actions, names]);

  useFrame((state, delta) => {
    if (!group.current) return;

    // Transient update
    const { rotation: storeRotation, scale: storeScale, isExploding } = useStore.getState();

    // Smooth Rotation
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, storeRotation[0] || 0, delta * 4);
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, storeRotation[1] || 0, delta * 4);
    group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, storeRotation[2] || 0, delta * 4);
    
    // Smooth Scale
    const targetScale = (storeScale || 1); 
    const currentScale = group.current.scale.x;
    const newScale = THREE.MathUtils.lerp(currentScale, targetScale, delta * 4);
    group.current.scale.setScalar(newScale);
    
    // Manual Idle Float Animation (Sine wave)
    const t = state.clock.getElapsedTime();
    group.current.position.y = baseY + Math.sin(t * 1) * 0.1;

    // Explode Animation logic (Spin)
    if (isExploding) {
        group.current.rotation.y += delta * 10;
    }
  });

  return (
    <Safe.group ref={group} position={position} rotation={rotation} scale={scale}>
       {scene && <Safe.primitive object={scene} />}
       <SafeContactShadows 
         position={[0, -1.19, 0]} 
         opacity={0.6} 
         scale={10} 
         blur={2} 
         far={1.5} 
         resolution={512}
         color="#000000"
       />
    </Safe.group>
  );
});

useGLTF.preload('/models/vision-pro.gltf', true);
