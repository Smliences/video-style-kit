/**
 * video-style-kit — styles/soul-figure/index.js
 * Pure ES Module style pack for volumetric frosted-soul 2-bone IK cinema shorts:
 * - rig.js: 2-bone IK solver, frosted head-lit protagonist, cool-slate shadow counterparts, locomotion & stance settling
 * - stage.js: 0.36x offscreen Gaussian bloom, camera-synced transforms, Nordic mist, ledges, mirror water, constellations
 * - typography.js: Parameterized 3-tier diegetic fog-lit serif/Latin lockup
 * - episode.js: Declarative createSoulEpisode() & renderSoulFrame() runner (plain HTML, Chrome CDP, and Remotion thin wrapper)
 */
export {
  easeInCubic,
  springDecay,
  solveTwoBoneIK,
  drawTaperedLimb,
  drawSoulEyes,
  computeRigGeometry,
  drawSoulCharacter,
  drawShadowCharacter,
  drawStoryGuest,
  storySteps,
  settleStoryStance,
  drawPlantedHeels,
} from './rig.js';

export {
  createAtmosphereFields,
  createDustField,
  createFireflyField,
  DEFAULT_DUST,
  DEFAULT_FIREFLIES,
  getBloomBuffer,
  compositeBloom,
  storyCamera,
  storyGlow,
  drawAtmosphereBase,
  drawGroundContact,
  drawLedge,
  drawDriftingDust,
  drawMirrorWaterSurface,
  drawWaterlineShimmer,
  withWaterMirror,
  drawWaterRipples,
  drawConstellation,
  roundRectPath,
  drawStar4,
  drawVignette,
  drawFilmGrain,
} from './stage.js';

export {
  SOUL_FONTS,
  DEFAULT_TYPOGRAPHY_TIMINGS,
  drawFogTypography,
} from './typography.js';

export {
  renderSoulFrame,
  createSoulEpisode,
} from './episode.js';
