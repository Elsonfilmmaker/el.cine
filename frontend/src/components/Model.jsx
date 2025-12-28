import React, { useRef, useEffect } from 'react';
import { useGLTF, useAnimations } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import useStore from '../store/useStore';
import * as THREE from 'three';
import { damp3 } from 'maath/easing';
import { Safe } from '../utils/sanitize';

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

  // Auto-scaling, Shadow & Reflection Logic
  useEffect(() => {
    if (scene) {
        scene.traverse((child) => {
            if (child.isMesh) {
                child.castShadow = true;
                child.receiveShadow = true; 

                // Enhance Glass Reflections
                const matName = child.material.name ? child.material.name.toLowerCase() : '';
                const meshName = child.name ? child.name.toLowerCase() : '';
                
                if (matName.includes('glass') || 
                    meshName.includes('glass') || 
                    child.material.transparent || 
                    child.material.opacity < 1.0) {
                    
                    // Make it reflective but NOT fully invisible
                    child.material.roughness = 0.05; // High polish
                    child.material.metalness = 0.5;  // Metallic reflection
                    child.material.envMapIntensity = 2.5; // Bright reflections
                    
                    // Use standard transparency instead of transmission to ensure visibility
                    child.material.transparent = true;
                    // Ensure it's not too transparent (0.1 is ghost-like, 0.4-0.6 is good for tinted glass)
                    // If the original opacity was 1 (opaque), force it to be semi. 
                    // If it was already low, bump it up a bit if user said "can't see".
                    child.material.opacity = 0.5; 
                    
                    // Disable transmission which might have caused it to vanish
                    if (child.material.isMeshPhysicalMaterial) {
                        child.material.transmission = 0; 
                    }
                    
                    child.material.side = THREE.DoubleSide; // Render both sides of glass
                    child.material.needsUpdate = true;
                }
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
    </Safe.group>
  );
});

useGLTF.preload('/models/vision-pro.gltf', true);
