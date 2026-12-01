# src/poc3d — INTERIM Three.js 2.5D prototype (P-011)

- **Not the production engine.** Babylon.js is (P-010). This exists so the D-047/D-048 look can be viewed in the chat workspace.
- Visual mechanics: tilted camera, lit sprites in a 3D diorama, bloom, tilt-shift blur, parallax layers, particles.
- Content: reuses the PLACEHOLDER data in `data/` unchanged. Language rules per D-035/D-038.
- Loads Three.js r128 from cdnjs (needs network). Open `index.html` through a browser.
- Single-file artifact: `python3 tools/build-poc3d-artifact.py <out.html>`.
- Verified: game logic (stubbed THREE), GLSL compile. **Not verified: actual rendering.**
- Delete or replace once the Babylon.js prototype exists.
- **Planner (D-083):** press P. Calendar and world choice (D-076, D-080), 10 save slots plus weekly autosave (D-073), party of up to 3 (D-072, D-082), and a test battle (speed order, flee 50% +10% per failed try). `planner.js` over `src/proto/systems.js`. Every number is placeholder data.
- **Dialogue stage:** talking opens the portrait stage (`stage-bridge.js`). The NPC speaks each line; moving the choice cursor shows what the protagonist FEELS, gated by language level with an inner-voice frame (D-058). Outfit follows the D-080 rules (rig stand-ins only). The public build uses a grey mannequin for both figures; a private build may supply protagonist definitions (D-053).
- Verified in headless Chromium with Three.js stubbed: planner, saves, party, battle (win, flee, defend), save blocking, stage gating. Not verified: real WebGL rendering, touch input, real devices.

