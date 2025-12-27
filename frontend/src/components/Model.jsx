import React, { useRef, useEffect } from 'react';
import { useGLTF, ContactShadows } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import useStore from '../store/useStore';
import * as THREE from 'three';
import { Safe, sanitize } from '../utils/sanitize';

const SafeContactShadows = sanitize(ContactShadows);

export function Model({ position, rotation, scale, ...rest }) {
  const group = useRef();
  
  // Base position y to oscillate around
  const baseY = position?.[1] || 0;

  // Load the GLTF safely (Enable draco just in case)
  const { scene } = useGLTF('/models/vision-pro.gltf', true);

  // Auto-scaling logic
  useEffect(() => {
    if (scene) {
        // Enable shadows on all meshes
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

    // Transient update: Read state directly without triggering re-render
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
       <SafeContactShadows position={[0, -1.2, 0]} opacity={0.4} scale={10} blur={2.5} far={4} />
    </Safe.group>
  );
}

useGLTF.preload('/models/vision-pro.gltf', true);
