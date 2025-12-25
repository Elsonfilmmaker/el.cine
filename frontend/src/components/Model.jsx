import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Text, Float, ContactShadows } from '@react-three/drei';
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
        {/* Placeholder for Vision Pro (The 33MB model crashes the WebGL context in this env) */}
        <mesh castShadow receiveShadow>
            <boxGeometry args={[1, 0.5, 0.6]} />
            <meshStandardMaterial 
                color="#e0e0e0" 
                roughness={0.1} 
                metalness={0.8}
            />
        </mesh>
        
        {/* Glass Front */}
        <mesh position={[0, 0, 0.31]}>
            <planeGeometry args={[0.9, 0.4]} />
            <meshPhysicalMaterial 
                color="black" 
                roughness={0} 
                metalness={1} 
                transmission={0.5} 
                thickness={0.5}
            />
        </mesh>

        <Text 
            position={[0, 0.4, 0]} 
            fontSize={0.1} 
            color="white"
            anchorX="center" 
            anchorY="middle"
        >
            Vision Pro (Preview)
        </Text>
      </Float>
      
      <ContactShadows position={[0, -1.5, 0]} opacity={0.5} scale={10} blur={2.5} far={4} color="black" />
    </group>
  );
}
