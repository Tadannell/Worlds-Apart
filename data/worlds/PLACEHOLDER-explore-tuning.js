// PLACEHOLDER exploration and presentation tuning (D-056 walk/run, D-047/D-048 look, D-088). Every number here is a stand-in
// for the owner to tune by feel; none is a design decision. Movement timings carry over from the Three.js prototype (P-011).
window.EW_DATA = window.EW_DATA || {};
window.EW_DATA.explore = {
  // seconds per tile; footfalls per tile drive the walk-cycle phase by distance (D-056)
  movement: { walkSecsPerTile: 0.2, runSecsPerTile: 0.11, stepsPerTileWalk: 1.0, stepsPerTileRun: 0.7 },
  // tilted perspective camera (D-047): vertical field of view (horizontal on portrait screens), offset above and behind the target,
  // follow speed, edge clamp in tiles
  camera: { fovDeg: 32, fovPortraitDeg: 44, height: 9, back: 8, follow: 6, clampMargin: { x: 6.8, zNear: 3.4, zFar: 3.6 } },
  // post-processing (D-048): motion blur on the background while moving (strength when walking / running; 0 = off), bloom,
  // depth of field for the tilt-shift miniature look (higher f-stop = less blur), vignette
  post: { motionBlurWalk: 0.5, motionBlurRun: 1.6, motionBlurSamples: 12, bloomThreshold: 0.72, bloomWeight: 0.45, bloomKernel: 48, dofFStop: 2.4, dofFocalLength: 300, vignette: 1.6 },
  // character billboards: on-screen height in tiles; lean as a fraction of the camera pitch (the sprite is stretched to keep its
  // on-screen size). More lean = less perspective shear at the screen edges, but above ~0.35 the head pokes into the wall when
  // standing next to it (the Three.js prototype used 0.8 and clipped). 0 = upright.
  sprite: { heightTiles: 1.46, tiltFactor: 0.35 }
};
