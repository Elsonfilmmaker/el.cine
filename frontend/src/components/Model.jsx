import React, { useRef, useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import useStore from '../store/useStore';
import * as THREE from 'three';
import { Safe, sanitize } from '../utils/sanitize';

export function Model({ position, rotation, scale, ...rest }) {
  const group = useRef();
  
  // Zustand State
  const { rotation: storeRotation, scale: storeScale, isExploding } = useStore.getState();
  
  // Base position y to oscillate around
  const baseY = position?.[1] || 0;

  // Load the GLTF safely (Enable draco just in case)
  const { scene } = useGLTF('/models/vision-pro.gltf', true);

  // Auto-scaling logic
  useEffect(() => {
    if (scene) {
        // Enable shadows on all meshes (Self-shadowing on the model itself)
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
            const s = 2 / maxDim; // Normalize to roughly 2 units
            scene.scale.setScalar(s);
        } else if (maxDim < 0.2) {
            const s = 2 / maxDim;
            scene.scale.setScalar(s);
        }
    }
  }, [scene]);

  useFrame((state, delta) => {
    if (!group.current) return;

    // Transient update for performance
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
       {/* ContactShadows removed to prevent flickering */}
    </Safe.group>
  );
}

useGLTF.preload('/models/vision-pro.gltf', true);
