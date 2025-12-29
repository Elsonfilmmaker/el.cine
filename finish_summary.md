## Final Polish - UI Stability & Deployment Fixes
- **UI Logic**: 
  - Stopped dynamically changing text/logo colors based on brightness.
  - Set a fixed light gray (`#f5f5f7`) background for the app container.
  - Reduced Logo size and set branding text to small, dark grey (`#333`).
  - Controls overlay now uses static neutral gray text.
  - Background color interpolation is active but capped to ensure text contrast.
- **Deployment**: Removed duplicate `WDS_SOCKET_PORT` from `.env`.
- **Status**: Visuals are consistent, controls are robust, and environment is deployment-ready.