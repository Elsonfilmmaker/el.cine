import React, { useRef, useState } from 'react';
import { useGLTF, Float, ContactShadows } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import useStore from '../store/useStore';
import * as THREE from 'three';

export function Model({ position, scale: modelScale, ...rest }) {
  // Load the GLTF - Commented out for debugging
  // const gltf = useGLTF('/models/vision-pro.gltf');
  // const scene = gltf.scene;
  const group = useRef();
  
  // Zustand State
  const { rotation, scale, isExploding } = useStore();

  /*
  if (!scene) {
      console.error("Model scene is null or undefined");
      return null;
  }
  */
  
  useFrame((state, delta) => {
    if (!group.current) return;

    // Smooth Rotation using standard lerp
    group.current.rotation.x = THREE.MathUtils.lerp(group.current.rotation.x, rotation[0], delta * 4);
    group.current.rotation.y = THREE.MathUtils.lerp(group.current.rotation.y, rotation[1], delta * 4);
    group.current.rotation.z = THREE.MathUtils.lerp(group.current.rotation.z, rotation[2], delta * 4);
    
    // Smooth Scale
    const targetScale = scale * 1.5; // Base scale adjusted
    const currentScale = group.current.scale.x;
    const newScale = THREE.MathUtils.lerp(currentScale, targetScale, delta * 4);
    group.current.scale.setScalar(newScale);

    // Explode Animation logic (Spin)
    if (isExploding) {
        group.current.rotation.y += delta * 10;
    }
  });

  return (
    <group ref={group} position={position} dispose={null}>
      <Float 
        speed={2} 
        rotationIntensity={0.5} 
        floatIntensity={1} 
        floatingRange={[-0.1, 0.1]}
      >
        {/* <primitive object={scene} /> */}
        <mesh>
            <boxGeometry args={[1, 0.5, 0.3]} />
            <meshStandardMaterial color="white" roughness={0.2} metalness={0.8} />
        </mesh>
      </Float>
      
      <ContactShadows position={[0, -1.5, 0]} opacity={0.5} scale={10} blur={2.5} far={4} color="black" />
    </group>
  );
}

useGLTF.preload('/models/vision-pro.gltf');
