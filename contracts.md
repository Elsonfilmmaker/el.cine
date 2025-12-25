# API Contracts & Backend Integration Plan

## Current State (Frontend Only)
- **3D Model**: Real 33MB model `/models/vision-pro.gltf` loaded successfully using `primitive` and `Float`.
- **Hand Tracking**: Mocked for stability in this headless environment (`HandTracker.jsx` simulates gestures).
- **UI**: 
  - Standard HTML overlays for controls.
  - Removed 3D Text component to avoid WebGL font rendering issues.

## Backend Implementation Plan
Although the core experience is client-side, we can add:
1. **Session Logging**: Track how long users spend in the experience.
2. **Gesture Analytics**: Store common gestures detected.
3. **User Preferences**: Save sensitivity settings.

### API Endpoints
| Method | Endpoint | Description |
|bbox|bbox|bbox|
| POST | `/api/session/start` | Initialize a new user session |
| POST | `/api/analytics/event` | Log an event (e.g., { type: "gesture", name: "pinch" }) |
| GET | `/api/settings` | Retrieve user sensitivity settings |
