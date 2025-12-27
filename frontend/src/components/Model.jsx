import React, { useRef } from 'react';
import { Gltf } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import useStore from '../store/useStore';
import * as THREE from 'three';

export function Model({ position, rotation, scale, ...rest }) {
  const group = useRef();
  
  // Zustand State
  const { rotation: storeRotation, scale: storeScale, isExploding } = useStore();
  
  // Base position y to oscillate around
  const baseY = position?.[1] || 0;

  useFrame((state, delta) => {
    if (!group.current) return;

    // Smooth Rotation
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, storeRotation[0] || 0, delta * 4);
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, storeRotation[1] || 0, delta * 4);
    group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, storeRotation[2] || 0, delta * 4);
    
    // Smooth Scale
    const targetScale = (storeScale || 1) * 1.5;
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

  // Explicitly extract only safe props to pass to the group
  // We DO NOT pass '...rest' to the group because React 19/DevTools might inject
  // props like 'x-line-number' which R3F tries to apply as nested properties (x.line.number), causing crashes.
  
  return (
    <group ref={group} position={position} rotation={rotation} scale={scale}>
      <Gltf src="/models/vision-pro.gltf" />
    </group>
  );
}
