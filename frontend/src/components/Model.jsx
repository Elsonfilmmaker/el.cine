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
  
  // Fixed Base Position (Lowered to -0.8 to sit on floor grid at -1.2)
  // Grid is at -1.2. Model center is 0. Model height is ~2. Bottom is ~-1.
  // We need to lower model by ~0.2 or slightly more.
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

    // Ignore store position, keep centered at [0, targetY, 0]
    // Use damp3 just for smoothness if we change targetY, but practically static here.
    damp3(group.current.position, [0, targetY, 0], 0.2, delta);

    const { rotation: targetRot, scale: targetScale, isExploding } = useStore.getState();

    // Smooth Rotation
    damp3(group.current.rotation, [targetRot[0], targetRot[1], targetRot[2]], 0.2, delta);
    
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
       
       {/* 
         Re-added ContactShadows for soft ground shadow.
         Positioned slightly above floor (-1.19 vs -1.2) to avoid z-fighting.
         Opacity reduced for softness.
       */}
       <SafeContactShadows 
         position={[0, -0.69, 0]} // Relative to model? No, absolute in group. 
         // If group is at -0.5, and we want shadow at -1.2, relative Y should be -0.7.
         // Let's rely on world position or adjust relative.
         // Actually ContactShadows renders from the group downwards.
         // If we put it here, it moves with group. 
         // User wants shadow on "fixed ground".
         // ContactShadows inside the model group will move if model moves.
         // But model position is now FIXED (damp3 to 0, targetY, 0).
         // So ContactShadows here is fine.
         // Grid is at -1.2. Model is at -0.5. Distance is 0.7.
         // Shadow plane should be at Y = -0.7 relative to group.
         // -0.5 + (-0.7) = -1.2. Correct.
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
