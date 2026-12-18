// Pixel-space helpers for the three.js layer that draws project covers over their HTML cards.

// Distance from a perspective camera to the z = 0 plane at which one world unit is one CSS pixel.
export const cameraDistance = (viewportHeight, fovDeg) => viewportHeight / 2 / Math.tan((fovDeg * Math.PI) / 360);

// A DOM rect (top-left origin, y down) as a plane centre and size in world space (centre origin, y up).
export const rectToPlane = (rect, vw, vh) => ({
  x: rect.left + rect.width / 2 - vw / 2,
  y: vh / 2 - rect.top - rect.height / 2,
  w: rect.width,
  h: rect.height,
});

// Scroll distance per frame as a bend amount in [-1, 1].
export const scrollVelocity = (dy) => Math.max(-1, Math.min(1, dy / 40)) || 0;
