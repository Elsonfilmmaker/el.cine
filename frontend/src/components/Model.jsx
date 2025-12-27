import React, { useRef, useEffect } from 'react';
import { useGLTF } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import useStore from '../store/useStore';
import * as THREE from 'three';
import { Safe } from '../utils/sanitize';

export function Model({ position, rotation, scale, ...rest }) {
  const group = useRef();
  
  // Zustand State
  const { rotation: storeRotation, scale: storeScale, isExploding } = useStore();
  
  // Base position y to oscillate around
  const baseY = position?.[1] || 0;

  // Load the GLTF safely (Enable draco just in case)
  const { scene } = useGLTF('/models/vision-pro.gltf', true);

  // Auto-scaling logic
  useEffect(() => {
    if (scene) {
        const box = new THREE.Box3().setFromObject(scene);
        const size = box.getSize(new THREE.Vector3());
        // If max dimension is huge (> 10), scale down. If tiny (< 0.1), scale up.
        const maxDim = Math.max(size.x, size.y, size.z);
        console.log("Model Size:", size, "Max Dim:", maxDim);
        
        if (maxDim > 20) {
            const s = 2 / maxDim; // Normalize to roughly 2 units
            scene.scale.setScalar(s);
        } else if (maxDim < 0.2) {
            const s = 2 / maxDim;
            scene.scale.setScalar(s);
        }
        // Center it?
        // scene.position.sub(box.getCenter(new THREE.Vector3()));
        // Actually, just let the group handle position.
    }
  }, [scene]);

  useFrame((state, delta) => {
    if (!group.current) return;

    // Smooth Rotation
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, storeRotation[0] || 0, delta * 4);
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, storeRotation[1] || 0, delta * 4);
    group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, storeRotation[2] || 0, delta * 4);
    
    // Smooth Scale
    const targetScale = (storeScale || 1); // Removed * 1.5 multiplier to avoid over-scaling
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
       
       {/* Debug Box - Visible only if model fails to show or for scale reference */}
       {/* <Safe.mesh position={[1.5, 0, 0]}>
         <boxGeometry args={[0.5, 0.5, 0.5]} />
         <meshStandardMaterial color="red" />
       </Safe.mesh> */}
    </Safe.group>
  );
}

useGLTF.preload('/models/vision-pro.gltf', true);
