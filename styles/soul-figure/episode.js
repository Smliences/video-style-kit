// Smliences/video-style-kit v3.9.0 — Declarative Soul Figure Episode Runner
import { getBloomBuffer, compositeBloom, drawDriftingDust, drawVignette, drawFilmGrain } from './stage.js';
import { drawFogTypography } from './typography.js';

/**
 * Render one deterministic frame of a SoulFigure episode (works in plain HTML, Chrome CDP, and Remotion).
 */
export function renderSoulFrame(ctx, t, W, H, episode, options) {
  if (!episode || typeof episode.renderScene !== 'function') {
    throw new Error('renderSoulFrame requires an episode with a renderScene(api) function');
  }
  const opts = options || {};
  const isLand = W > H;
  const bloom = getBloomBuffer(W, H, opts);
  const unit = Math.min(W, H) / 1080;

  episode.renderScene({
    ctx,
    bloomCtx: bloom.ctx,
    bloomSX: bloom.sx,
    bloomSY: bloom.sy,
    W,
    H,
    t,
    isLand,
    unit,
    episode,
  });

  if (episode.dustWind !== null) {
    const wind = Array.isArray(episode.dustWind) ? episode.dustWind : [0.008, -0.006];
    drawDriftingDust(ctx, W, H, t, episode.mistRGB || [194, 214, 238], wind[0], wind[1], episode.dustField);
  }

  if (!opts.hideTypography) {
    drawFogTypography(ctx, bloom.ctx, bloom.sx, bloom.sy, W, H, t, episode, {
      isLand,
      timings: opts.timings || episode.typographyTimings,
      watermark: opts.watermark,
    });
  }

  compositeBloom(ctx, bloom, W, H, opts.bloomBlurPx ?? 14);
  drawVignette(ctx, W, H, opts.vignette ?? 0.64);
  drawFilmGrain(ctx, W, H, opts.grain ?? 0.13, Math.floor(t * (episode.fps || 30)), opts);
}

/**
 * Create a validated, reusable SoulFigure episode descriptor with an attached `.render(ctx, t, W, H, options)` method.
 */
export function createSoulEpisode(config) {
  if (!config || typeof config !== 'object') {
    throw new Error('createSoulEpisode requires a config object');
  }
  if (typeof config.renderScene !== 'function') {
    throw new Error('createSoulEpisode requires a renderScene(api) function');
  }
  const episode = {
    id: String(config.id || 'untitled'),
    name: config.name || '',
    spacedEn: config.spacedEn || '',
    label: config.label || config.name || String(config.id || 'untitled'),
    line1: config.line1 || '',
    line2: config.line2 || '',
    punch: config.punch || '',
    mistRGB: Array.isArray(config.mistRGB) ? config.mistRGB : [194, 214, 238],
    accentRGB: Array.isArray(config.accentRGB) ? config.accentRGB : [242, 228, 198],
    duration: Number.isFinite(config.duration) && config.duration > 0 ? config.duration : 12.0,
    fps: Number.isFinite(config.fps) && config.fps > 0 ? config.fps : 30,
    watermark: config.watermark || '',
    dustWind: config.dustWind === undefined ? [0.008, -0.006] : config.dustWind,
    dustField: config.dustField,
    typographyTimings: config.typographyTimings,
    renderScene: config.renderScene,
    render(ctx, t, W, H, options) {
      renderSoulFrame(ctx, t, W, H, episode, options);
    },
  };
  return episode;
}
