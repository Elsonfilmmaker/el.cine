# API Contracts & Backend Integration Plan

## Current State (Frontend Only)
- **3D Model**: Real 33MB model `/models/vision-pro.gltf` loaded successfully using `drei/Gltf` component.
- **Animation**: Manual sine-wave floating animation implemented in `useFrame` for stability.
- **Hand Tracking**: Mocked for stability in development (`HandTracker.jsx` simulates gestures).
- **UI**: Minimalist HTML overlays. 3D Text removed to prevent font engine errors.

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
