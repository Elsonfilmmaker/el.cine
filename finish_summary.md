## Animation Jitter Fixed
- **Root Cause**: Adjusting the slider triggered re-renders of `Experience.jsx`, which cascaded to `Model.jsx`. This caused `useAnimations` to re-evaluate and reset the animation mixer to the beginning (`reset()`) on every frame of the drag, resulting in a "shaking" effect.
- **Fix**:
  1.  **Memoization**: Wrapped `Model` in `React.memo` to prevent re-renders when parent state (like lighting) changes.
  2.  **Stable Props**: Updated `Experience.jsx` to pass a static constant `MODEL_POSITION` array instead of a new array literal on every render.
  3.  **Animation Logic**: Added a check `if (!action.isRunning())` before resetting/playing animations to prevent restarting active animations during any potential re-renders.
- **Result**: Animation plays smoothly even while adjusting sliders. Performance is also improved.