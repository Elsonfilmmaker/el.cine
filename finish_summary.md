## Final Polish - Reflections Added
- **Reflections**: Enhanced the `Model.jsx` loader logic to traverse the scene graph. Any mesh with "glass" in its name or transparent properties gets upgraded to a physical glass material (`roughness=0.05`, `transmission=0.95`, `envMapIntensity=2`).
- **Result**: The Vision Pro's front glass should now exhibit realistic reflections from the studio environment map.
- **Status**: Deployment ready.