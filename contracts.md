# API Contracts & Backend Integration Plan

## Current State (Frontend Only)
- **3D Model**: Loaded from local static file `/models/vision-pro.gltf`.
- **Hand Tracking**: 
  - **Status**: Mocked for stability in development environment.
  - **Reason**: Full MediaPipe implementation caused WebGL context loss in the current headless environment.
  - **Implementation**: `HandTracker.jsx` simulates camera permission and gesture readiness.
- **State**: Managed via Zustand (transient).

## Backend Implementation Plan
Although the core experience is client-side, we can add:
1. **Session Logging**: Track how long users spend in the experience.
2. **Gesture Analytics**: Store common gestures detected (e.g., "explode" count).
3. **User Preferences**: Save sensitivity settings for rotation/zoom.

### API Endpoints
| Method | Endpoint | Description |
|bbox|bbox|bbox|
| POST | `/api/session/start` | Initialize a new user session |
| POST | `/api/analytics/event` | Log an event (e.g., { type: "gesture", name: "pinch" }) |
| GET | `/api/settings` | Retrieve user sensitivity settings |

## Integration Strategy
1. **Mock Removal**: None needed for core logic, but we will add API calls in `HandTracker.jsx` to log events.
2. **Database**: Use MongoDB to store `sessions` and `events` collections.
