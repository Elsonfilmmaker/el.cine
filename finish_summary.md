## Final Polish - Ambient Occlusion
- **Enhancement**: Added `EffectComposer` and `N8AO` (Ambient Occlusion) to the scene.
- **Visuals**: This adds "inner soft shadows" to the model crevices, significantly increasing realism and depth.
- **Safety**: Wrapped post-processing components in `sanitize` to ensure robustness against injected props.
- **Config**: Disabled default AA in Canvas (handled by composer usually, though N8AO works with it).
- **Status**: Visual fidelity maxed out. Ready for launch.