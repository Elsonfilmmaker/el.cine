## Final Adjustments
- **Position Fixed**: Disabled hand-tracking translation control. The model is now centered at `[0, -0.5, 0]` to sit realistically on the floor grid.
- **Shadows**: 
  - Restored `ContactShadows` (sanitized) attached to the Model group.
  - Positioned the shadow plane at relative `Y=-0.7` so it aligns perfectly with the environment grid at `Y=-1.2`.
  - Tuned opacity to `0.4` for a soft, realistic look without flickering.
- **Status**: Visuals and interactions are polished. Ready for launch.