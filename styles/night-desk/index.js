/**
 * video-style-kit — styles/night-desk/index.js
 * Unified entry point for the 2D 3/4 high-angle warm night-desk illustration pack.
 * Exports only night-desk environment & prop APIs (no core/math re-export pollution).
 */
export {
  DESK_THEMES,
  createDeskTextures,
  drawFeatheredShadow,
  drawTableReflection,
  drawRoomWall,
  drawWalnutDesk,
  drawTyndallCone,
  drawPerimeterVignette,
  drawFilmGrain,
} from './env.js';
export * from './props/index.js';
