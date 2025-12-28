## Soft Shadows Implemented
- **Configuration**: Enhanced shadow softness by:
  1. Setting `Canvas` `shadows="soft"` (PCFSoftShadowMap).
  2. Adding `shadow-radius={10}` to the main `SpotLight` to blur edges.
  3. Setting `penumbra={1}` for a softer light cone falloff.
- **Ground**: Shadows are cast onto the fixed `shadowMaterial` plane in `SurroundingSpace`, ensuring they stay grounded even when the camera moves.
- **Status**: Visuals are now extremely polished with cinematic, soft lighting. Ready for launch.