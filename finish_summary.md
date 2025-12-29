## Rotation Sensitivity Increased
- **Change**: Updated `HandTracker.jsx` to map horizontal hand movement to `2 * PI` (360 degrees) instead of `PI`.
- **Result**: Users can now fully rotate the model 360 degrees by moving their hand from edge to edge of the frame.
- **Pitch**: Vertical movement maps to `PI` (180 degrees), allowing full top-to-bottom inspection without disorientation.
- **Status**: Ready for launch.