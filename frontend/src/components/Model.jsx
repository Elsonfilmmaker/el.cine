import React, { useRef, useState } from 'react';
import { useGLTF, Float, Environment, ContactShadows, Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import useStore from '../store/useStore';
import * as THREE from 'three';
import { damp3, damp } from 'maath/easing';

export function Model(props) {
  // Load the GLTF
  const { nodes, materials, scene } = useGLTF('/models/vision-pro.gltf');
  const group = useRef();
  
  // Zustand State
  const { rotation, scale, isExploding } = useStore();
  
  // Local state for smooth dampening
  const [exploded, setExploded] = useState(false);

  useFrame((state, delta) => {
    if (!group.current) return;

    // Smooth Rotation
    // Damping to make hand movement feel fluid and heavy, not jittery
    damp3(group.current.rotation, [rotation[0], rotation[1], rotation[2]], 0.25, delta);
    
    // Smooth Scale
    const targetScale = scale * 1.5; // Base scale multiplier
    damp(group.current.scale, 'x', targetScale, 0.25, delta);
    damp(group.current.scale, 'y', targetScale, 0.25, delta);
    damp(group.current.scale, 'z', targetScale, 0.25, delta);

    // Explode Animation logic
    // If isExploding, we could detach parts? 
    // Since we are loading a generic GLTF without knowing exact parts, we can do a "shake" or "spin"
    if (isExploding) {
        group.current.rotation.y += delta * 10; // Fast spin
    }
  });

  return (
    <group ref={group} {...props} dispose={null}>
      <Float 
        speed={2} 
        rotationIntensity={0.5} 
        floatIntensity={1} 
        floatingRange={[-0.1, 0.1]}
      >
        {/* Render the primitive scene directly if nodes are complex */}
        <primitive object={scene} />
      </Float>
      
      {/* Dynamic Shadows */}
      <ContactShadows position={[0, -1.5, 0]} opacity={0.5} scale={10} blur={2.5} far={4} color="black" />
    </group>
  );
}

// Preload the model
useGLTF.preload('/models/vision-pro.gltf');
