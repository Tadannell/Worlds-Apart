# src/poc3d — INTERIM Three.js 2.5D prototype (P-011)

- **Not the production engine.** Babylon.js is (P-010). This exists so the D-047/D-048 look can be viewed in the chat workspace.
- Visual mechanics: tilted camera, lit sprites in a 3D diorama, bloom, tilt-shift blur, parallax layers, particles.
- Content: reuses the PLACEHOLDER data in `data/` unchanged. Language rules per D-035/D-038.
- Loads Three.js r128 from cdnjs (needs network). Open `index.html` through a browser.
- Single-file artifact: `python3 tools/build-poc3d-artifact.py <out.html>`.
- Verified: game logic (stubbed THREE), GLSL compile. **Not verified: actual rendering.**
- Delete or replace once the Babylon.js prototype exists.
