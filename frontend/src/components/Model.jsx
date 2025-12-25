import React, { useRef } from 'react';
import { Gltf } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import useStore from '../store/useStore';
import * as THREE from 'three';

export function Model(props) {
  const group = useRef();
  
  // Zustand State
  const { rotation, scale, isExploding } = useStore();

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
    
    // Manual Float Animation (Sine wave on Y)
    // We add it to the base position y (-0.5 usually)
    // But since props.position might be set, we should ideally use a child group for floating
    // For simplicity, we'll just oscillate the group's position.y a bit relative to its current
    // But lerp interferes.
    // Let's rely on the natural "breathing" or just keep it stable for now to avoid complexity.
    // Or add a slight bobbing to rotation.
    
    const t = state.clock.getElapsedTime();
    group.current.position.y = (props.position?.[1] || 0) + Math.sin(t) * 0.1;

    // Explode Animation logic (Spin)
    if (isExploding) {
        group.current.rotation.y += delta * 10;
    }
  });

  return (
    <group ref={group} {...props}>
      <Gltf src="/models/vision-pro.gltf" castShadow receiveShadow />
      
      {/* Simple shadow plane instead of ContactShadows */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.2, 0]}>
        <planeGeometry args={[10, 10]} />
        <meshBasicMaterial color="#000" opacity={0.5} transparent />
      </mesh>
    </group>
  );
}
