import React, { useRef } from 'react';
import { useGLTF, Float } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import useStore from '../store/useStore';
import * as THREE from 'three';

export function Model(props) {
  const group = useRef();
  
  // Zustand State
  const { rotation, scale, isExploding } = useStore();

  // Load the GLTF safely
  const { scene } = useGLTF('/models/vision-pro.gltf');

  useFrame((state, delta) => {
    if (!group.current) return;

    // Smooth Rotation
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, rotation[0] || 0, delta * 4);
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, rotation[1] || 0, delta * 4);
    group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, rotation[2] || 0, delta * 4);
    
    // Smooth Scale
    const targetScale = (scale || 1) * 1.5;
    const currentScale = group.current.scale.x;
    const newScale = THREE.MathUtils.lerp(currentScale, targetScale, delta * 4);
    group.current.scale.setScalar(newScale);

    // Explode Animation logic (Spin)
    if (isExploding) {
        group.current.rotation.y += delta * 10;
    }
  });

  return (
    <group ref={group} {...props}>
      <Float 
        speed={2} 
        rotationIntensity={0.5} 
        floatIntensity={1} 
        floatingRange={[-0.1, 0.1]}
      >
        {scene && <primitive object={scene} />}
      </Float>
    </group>
  );
}

useGLTF.preload('/models/vision-pro.gltf');
