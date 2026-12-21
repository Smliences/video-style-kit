// Smliences/video-style-kit — Core Whole-Scene Camera & Momentum Transition Helpers
// Zero implicit globals, deterministic RNG only (mulberry32), aspect-ratio adaptive.

import { clamp, lerp, easeInOutCubic, mulberry32 } from './math.js';

/**
 * Compute exact closed-form minimum zoom scale around pivot (cx, cy) so that
 * panning (panX, panY) and rotating (rot) never expose blank canvas borders.
 *
 * @param {number} W - Canvas width in px
 * @param {number} H - Canvas height in px
 * @param {number} cx - Pivot X in px
 * @param {number} cy - Pivot Y in px
 * @param {number} [panX=0] - Horizontal translation in px
 * @param {number} [panY=0] - Vertical translation in px
 * @param {number} [rot=0] - Rotation angle in radians
 * @returns {number} Minimum safe zoom factor (>= 1.0)
 */
export function computeClosedFormOverscan(W, H, cx, cy, panX = 0, panY = 0, rot = 0) {
  const oxL = (cx + panX) / Math.max(1, cx);
  const oxR = (W - cx - panX) / Math.max(1, W - cx);
  const oyT = (cy + panY) / Math.max(1, cy);
  const oyB = (H - cy - panY) / Math.max(1, H - cy);
  const rotPad = Math.abs(rot) * 1.65;
  return Math.max(1.0, oxL, oxR, oyT, oyB) + rotPad;
}

/**
 * Apply a whole-scene camera transform (zoom + pan + rot about pivot cx, cy)
 * with automatic closed-form overscan so background, actors, props, and VFX
 * move together with zero exposed canvas borders.
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} W - Canvas width in px
 * @param {number} H - Canvas height in px
 * @param {{zoom?: number, cx?: number, cy?: number, panX?: number, panY?: number, rot?: number}} cam
 * @param {() => void} drawFn - Scene render callback invoked inside the camera transform
 */
export function withCameraTransform(ctx, W, H, cam, drawFn) {
  const cx = cam.cx ?? W * 0.5;
  const cy = cam.cy ?? H * 0.5;
  const panX = cam.panX ?? 0;
  const panY = cam.panY ?? 0;
  const rot = cam.rot ?? 0;
  const baseZoom = cam.zoom ?? 1.0;
  const minSafe = computeClosedFormOverscan(W, H, cx, cy, panX, panY, rot);
  const finalZoom = Math.max(minSafe, baseZoom);

  ctx.save();
  if (finalZoom !== 1.0 || panX !== 0 || panY !== 0 || rot !== 0) {
    ctx.translate(cx + panX, cy + panY);
    if (rot) ctx.rotate(rot);
    ctx.scale(finalZoom, finalZoom);
    ctx.translate(-cx, -cy);
  }
  drawFn();
  ctx.restore();
}

/**
 * Draw deterministic 3-layer directional speed lines + soft wipe band for
 * whip-pan cut transitions. Uses `mulberry32` (zero Math.random).
 *
 * @param {CanvasRenderingContext2D} ctx
 * @param {number} W - Canvas width in px
 * @param {number} H - Safe-zone height in px (e.g. H or subtitle-clipped height)
 * @param {number} p - Normalized transition progress [0, 1]
 * @param {object} [opts]
 * @param {number} [opts.dir=-1] - Horizontal direction (-1 = left, 1 = right)
 * @param {string} [opts.colorPrefix='rgba(255,224,148,'] - RGBA prefix ending with comma
 * @param {number} [opts.alphaScale=0.65] - Master opacity multiplier
 * @param {number} [opts.seed=9913] - Deterministic RNG seed
 */
export function drawDirectionalSpeedLines(ctx, W, H, p, opts = {}) {
  const {
    dir = -1,
    colorPrefix = 'rgba(255,224,148,',
    alphaScale = 0.65,
    seed = 9913,
  } = opts;
  const env = Math.sin(clamp(p, 0, 1) * Math.PI);
  if (env <= 0.01) return;

  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const rand = mulberry32(seed);

  for (let layer = 0; layer < 3; layer++) {
    const layerOffX = (layer - 1) * 95 * dir;
    const layerAlpha = layer === 1 ? 1.0 : 0.48;
    const count = layer === 1 ? 22 : 12;
    for (let i = 0; i < count; i++) {
      const y = H * 0.06 + rand() * (H * 0.88);
      const len = W * (0.125 + rand() * 0.25);
      const speed = 0.85 + rand() * 0.75 + layer * 0.12;
      const span = W + len * 1.6;
      const travel = (p * speed * span) % span;
      const x = (dir < 0 ? W + len * 0.8 - travel : -len * 0.8 + travel) + layerOffX;
      const a = (0.32 + rand() * 0.45) * env * alphaScale * layerAlpha;
      ctx.strokeStyle = `${colorPrefix}${a.toFixed(3)})`;
      ctx.lineWidth = (layer === 1 ? 2.5 : 1.5) + rand() * 3.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + dir * len, y);
      ctx.stroke();
    }
  }

  const wipeX = dir < 0
    ? lerp(W * 1.2, -W * 0.2, easeInOutCubic(p))
    : lerp(-W * 0.2, W * 1.2, easeInOutCubic(p));
  const wipeGrad = ctx.createLinearGradient(wipeX - W * 0.12, 0, wipeX + W * 0.12, 0);
  wipeGrad.addColorStop(0, `${colorPrefix}0)`);
  wipeGrad.addColorStop(0.5, `${colorPrefix}${(0.28 * env).toFixed(3)})`);
  wipeGrad.addColorStop(1, `${colorPrefix}0)`);
  ctx.fillStyle = wipeGrad;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}
