import React, { useRef, useEffect } from 'react';
import { useGLTF, useAnimations, ContactShadows } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import useStore from '../store/useStore';
import * as THREE from 'three';
import { damp3 } from 'maath/easing';
import { Safe, sanitize } from '../utils/sanitize';

const SafeContactShadows = sanitize(ContactShadows);

// Wrap in React.memo to prevent re-renders
export const Model = React.memo(function Model({ position, rotation, scale, ...rest }) {
  const group = useRef();
  
  // Zustand State
  const isPlaying = useStore((state) => state.isPlaying);
  
  // Fixed Base Position
  const targetY = -0.5;

  // Load the GLTF safely
  const { scene, animations } = useGLTF('/models/vision-pro.gltf', true);
  
  // Extract animations
  const { actions, names } = useAnimations(animations, group);

  // Auto-scaling & Shadow Logic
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

    damp3(group.current.position, [0, targetY, 0], 0.2, delta);

    const { rotation: targetRot, scale: targetScale, isExploding } = useStore.getState();

    // Smooth Rotation
    // Increased damp time to 0.25 for smoother, less jittery feel
    damp3(group.current.rotation, [targetRot[0], targetRot[1], targetRot[2]], 0.25, delta);
    
    // Smooth Scale
    const currentScale = group.current.scale.x;
    const nextScale = THREE.MathUtils.lerp(currentScale, targetScale, delta * 4);
    group.current.scale.setScalar(nextScale);

    if (isExploding) {
        group.current.rotation.y += delta * 10;
    }
  });

  return (
    <Safe.group ref={group} rotation={rotation} scale={scale}>
       {scene && <Safe.primitive object={scene} />}
       
       <SafeContactShadows 
         position={[0, -0.69, 0]} 
         opacity={0.4} 
         scale={10} 
         blur={2.5} 
         far={1.5} 
         resolution={512}
         color="#000000"
       />
    </Safe.group>
  );
});

useGLTF.preload('/models/vision-pro.gltf', true);
