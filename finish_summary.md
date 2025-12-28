## Final Polish - Standard Shadows
- **Action**: Switched from `ContactShadows` (which was flickering/z-fighting) to standard physical shadows (`castShadow` / `receiveShadow`).
- **Implementation**: 
  - Added a `shadowMaterial` plane in `SurroundingSpace` to receive shadows on the ground.
  - Configured `SpotLight` in `Experience` to cast high-res shadows (`2048x2048`).
  - Enabled `castShadow` on the `Model`.
- **Result**: Stable, realistic shadows that ground the model without screen-space artifacts.
- **Status**: Ready for launch.