// Smliences/video-style-kit v3.9.0 — Volumetric Fog Stage, Camera, Water & Finishing FX
import { clamp, lerp, mulberry32, prog, smooth, easeOutCubic } from '../../core/math.js';

export function createAtmosphereFields(seed = 991177, dustCount = 95, fireflyCount = 36) {
  const rng = mulberry32(seed);
  const dust = [];
  const fireflies = [];
  for (let i = 0; i < dustCount; i++) {
    dust.push({
      x: rng(),
      y: rng(),
      r: 0.7 + rng() * 2.0,
      vx: (rng() - 0.5) * 0.015,
      vy: 0.008 + rng() * 0.022,
      phase: rng() * Math.PI * 2,
      depth: 0.35 + rng() * 0.85,
    });
  }
  for (let i = 0; i < fireflyCount; i++) {
    fireflies.push({
      a: -Math.PI * 0.95 + rng() * Math.PI * 1.15,
      speed: 0.25 + rng() * 0.85,
      r: 1.4 + rng() * 3.0,
      drift: (rng() - 0.5) * 40,
      phase: rng() * Math.PI * 2,
    });
  }
  return { dust, fireflies };
}

export function createDustField(seed = 991177, count = 95) {
  return createAtmosphereFields(seed, count, 0).dust;
}

export function createFireflyField(seed = 991177, count = 36) {
  return createAtmosphereFields(seed, 95, count).fireflies;
}

const _defaultFields = createAtmosphereFields(991177, 95, 36);
export const DEFAULT_DUST = _defaultFields.dust;
export const DEFAULT_FIREFLIES = _defaultFields.fireflies;

// Lazy offscreen bloom buffer (zero top-level DOM touch so Node ESM checks succeed)
let _bloomCanvas = null;
let _bloomCtx = null;

/**
 * Acquire a cleared 0.36x offscreen bloom canvas synchronized to target W x H.
 */
export function getBloomBuffer(W, H, options) {
  const scale = options?.bloomScale ?? 0.36;
  const bw = Math.max(160, Math.round(W * scale));
  const bh = Math.max(160, Math.round(H * scale));

  if (options?.createCanvas) {
    const c = options.createCanvas(bw, bh);
    const ctx = c.getContext('2d');
    if (ctx.setTransform) ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (ctx.clearRect) ctx.clearRect(0, 0, bw, bh);
    return { canvas: c, ctx, sx: bw / W, sy: bh / H };
  }

  if (!_bloomCanvas) {
    _bloomCanvas = document.createElement('canvas');
    _bloomCtx = _bloomCanvas.getContext('2d');
  }
  if (_bloomCanvas.width !== bw || _bloomCanvas.height !== bh) {
    _bloomCanvas.width = bw;
    _bloomCanvas.height = bh;
  }
  _bloomCtx.setTransform(1, 0, 0, 1, 0, 0);
  _bloomCtx.clearRect(0, 0, bw, bh);
  return { canvas: _bloomCanvas, ctx: _bloomCtx, sx: bw / W, sy: bh / H };
}

/**
 * Composite offscreen volumetric bloom buffer back onto main canvas with screen blend + blur.
 */
export function compositeBloom(ctx, bloom, W, H, blurPx = 14) {
  if (!bloom || !bloom.canvas) return;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.filter = `blur(${blurPx}px)`;
  ctx.drawImage(bloom.canvas, 0, 0, W, H);
  ctx.filter = 'none';
  ctx.restore();
}

/**
 * Apply identical camera transform to main ctx or offscreen bloomCtx (pass scaleX/scaleY = bloomSX/bloomSY).
 */
export function storyCamera(surface, cam, scaleX = 1, scaleY = 1) {
  surface.save();
  surface.scale(scaleX, scaleY);
  surface.translate(cam.W * 0.5, cam.H * 0.5);
  surface.scale(cam.zoom, cam.zoom);
  surface.translate(-cam.cx, -cam.cy);
}

/**
 * Soft radial light pool helper (source-over safe; rgb may be [r,g,b] array or "r,g,b" string).
 */
export function storyGlow(surface, centerX, centerY, radius, rgb, alpha) {
  if (alpha <= 0) return;
  const col = Array.isArray(rgb) ? `${rgb[0]},${rgb[1]},${rgb[2]}` : rgb;
  const light = surface.createRadialGradient(centerX, centerY, 0, centerX, centerY, radius);
  light.addColorStop(0, `rgba(${col},${alpha})`);
  light.addColorStop(1, `rgba(${col},0)`);
  surface.fillStyle = light;
  surface.fillRect(centerX - radius, centerY - radius, radius * 2, radius * 2);
}

/**
 * Deep Nordic studio backdrop + organic volumetric fog pools painted into bloomCtx.
 */
export function drawAtmosphereBase(ctx, bloomCtx, bloomSX, bloomSY, W, H, t, mistRGB, focusX, focusY) {
  const bg = ctx.createRadialGradient(focusX, focusY * 0.85, Math.min(W, H) * 0.05, W * 0.5, H * 0.5, Math.max(W, H) * 0.88);
  bg.addColorStop(0, '#161c26');
  bg.addColorStop(0.45, '#0c1017');
  bg.addColorStop(1, '#05060a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  if (!bloomCtx) return;
  bloomCtx.save();
  bloomCtx.scale(bloomSX, bloomSY);
  const r = mistRGB[0], g = mistRGB[1], b = mistRGB[2];
  const driftX = Math.sin(t * 0.35) * W * 0.03;

  const skyR = Math.max(W, H) * 0.52;
  const sg = bloomCtx.createRadialGradient(W * 0.5 + driftX, H * 0.24, 10, W * 0.5 + driftX, H * 0.28, skyR);
  sg.addColorStop(0, `rgba(${r},${g},${b},0.34)`);
  sg.addColorStop(0.45, `rgba(${r},${g},${b},0.13)`);
  sg.addColorStop(1, `rgba(${r},${g},${b},0)`);
  bloomCtx.fillStyle = sg;
  bloomCtx.beginPath();
  bloomCtx.arc(W * 0.5 + driftX, H * 0.28, skyR, 0, Math.PI * 2);
  bloomCtx.fill();

  const midR = Math.min(W, H) * 0.56;
  const mg = bloomCtx.createRadialGradient(focusX, focusY, 12, focusX, focusY, midR);
  mg.addColorStop(0, `rgba(${r},${g},${b},0.26)`);
  mg.addColorStop(0.55, `rgba(${r},${g},${b},0.09)`);
  mg.addColorStop(1, `rgba(${r},${g},${b},0)`);
  bloomCtx.fillStyle = mg;
  bloomCtx.beginPath();
  bloomCtx.arc(focusX, focusY, midR, 0, Math.PI * 2);
  bloomCtx.fill();
  bloomCtx.restore();
}

/**
 * Ground bounce illumination + tight contact shadow beneath character feet (explicit source-over).
 */
export function drawGroundContact(ctx, x, y, radius, lightStrength, mistRGB) {
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  const bounce = ctx.createRadialGradient(x, y, 2, x, y, radius * 2.8);
  bounce.addColorStop(0, `rgba(${mistRGB[0]},${mistRGB[1]},${mistRGB[2]},${(0.18 * lightStrength).toFixed(3)})`);
  bounce.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.24);
  ctx.fillStyle = bounce;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 2.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const sh = ctx.createRadialGradient(x, y, 1, x, y, radius);
  sh.addColorStop(0, `rgba(2, 4, 8, ${(0.72 * lightStrength).toFixed(3)})`);
  sh.addColorStop(1, 'rgba(2, 4, 8, 0)');
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, 0.22);
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.restore();
}

/**
 * 2.5D dark architectural ledge / cliff block with silver top rim-light.
 */
export function drawLedge(ctx, x, y, w, h, mistRGB, rimAlpha = 0.38) {
  ctx.save();
  const lg = ctx.createLinearGradient(x, y, x, y + h);
  lg.addColorStop(0, '#1e2531');
  lg.addColorStop(0.14, '#11151d');
  lg.addColorStop(1, '#05070b');
  ctx.fillStyle = lg;
  ctx.fillRect(x, y, w, h);

  const rg = ctx.createLinearGradient(x, y, x + w, y);
  rg.addColorStop(0, `rgba(${mistRGB[0]},${mistRGB[1]},${mistRGB[2]},${(rimAlpha * 0.35).toFixed(3)})`);
  rg.addColorStop(0.5, `rgba(${mistRGB[0]},${mistRGB[1]},${mistRGB[2]},${rimAlpha.toFixed(3)})`);
  rg.addColorStop(1, `rgba(${mistRGB[0]},${mistRGB[1]},${mistRGB[2]},${(rimAlpha * 0.5).toFixed(3)})`);
  ctx.fillStyle = rg;
  ctx.fillRect(x, y, w, 2.2);
  ctx.restore();
}

/**
 * Aspect-adaptive drifting ambient mist dust motes.
 */
export function drawDriftingDust(ctx, W, H, t, mistRGB, windX = 0, windY = 0, dustField = DEFAULT_DUST) {
  ctx.save();
  for (let i = 0; i < dustField.length; i++) {
    const d = dustField[i];
    const px = ((d.x + t * (d.vx + windX) * d.depth + Math.sin(t * 0.5 + d.phase) * 0.015 + 10) % 1) * W;
    const py = ((d.y + t * (d.vy + windY) * d.depth + 10) % 1) * H;
    const tw = 0.22 + 0.58 * (0.5 + 0.5 * Math.sin(t * 2.1 + d.phase));
    ctx.fillStyle = `rgba(${mistRGB[0]},${mistRGB[1]},${mistRGB[2]},${(tw * 0.42 * d.depth).toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(px, py, d.r * d.depth, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Abyssal mirror water surface + crisp waterline shimmer.
 */
export function drawMirrorWaterSurface(ctx, W, H, waterY) {
  const wg = ctx.createLinearGradient(0, waterY, 0, H * 1.15);
  wg.addColorStop(0, '#101626');
  wg.addColorStop(0.42, '#080c16');
  wg.addColorStop(1, '#030408');
  ctx.fillStyle = wg;
  ctx.fillRect(-W * 0.25, waterY, W * 1.5, H * 0.65);
}

/**
 * Draw crisp mirror waterline shimmer at y = waterY.
 */
export function drawWaterlineShimmer(ctx, W, waterY) {
  const wl = ctx.createLinearGradient(W * 0.08, waterY, W * 0.92, waterY);
  wl.addColorStop(0, 'rgba(200,214,242,0)');
  wl.addColorStop(0.5, 'rgba(210,224,250,0.38)');
  wl.addColorStop(1, 'rgba(200,214,242,0)');
  ctx.strokeStyle = wl;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(W * 0.08, waterY);
  ctx.lineTo(W * 0.92, waterY);
  ctx.stroke();
}

/**
 * Pivot-locked underwater mirror reflection helper around exact waterline y = waterY.
 */
export function withWaterMirror(ctx, waterY, squashY, shimmerX, drawFn) {
  ctx.save();
  ctx.translate(shimmerX || 0, waterY);
  ctx.scale(1, -(squashY || 0.72));
  ctx.translate(0, -waterY);
  drawFn(ctx);
  ctx.restore();
}

/**
 * Concentric elliptical water ripples expanding from (tapX, waterY).
 */
export function drawWaterRipples(ctx, tapX, waterY, unit, rippleProgress, rgb, count = 3) {
  if (rippleProgress <= 0.01) return;
  for (let rIdx = 0; rIdx < count; rIdx++) {
    const rp = clamp(rippleProgress * 1.35 - rIdx * 0.22, 0, 1);
    if (rp <= 0.01) continue;
    const rad = easeOutCubic(rp) * 420 * unit;
    const alpha = (1 - rp) * 0.70;
    ctx.save();
    ctx.translate(tapX, waterY + 4 * unit);
    ctx.scale(1, 0.16);
    ctx.strokeStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha.toFixed(3)})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, rad, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
}

/**
 * Parameterized constellation star-line reveal (zero hardcoded episode timestamps).
 */
export function drawConstellation(ctx, bloomCtx, centerX, centerY, scale, time, config) {
  const {
    stars = [],
    links = [],
    startTime = 0,
    linkDuration = 0.44,
    starDuration = 0.37,
    stagger = 0.11,
    rotation = -0.66,
    majorIndices = [],
    rgb = [188, 217, 255],
  } = config || {};
  if (time < startTime || stars.length === 0) return;

  const surfaces = bloomCtx ? [ctx, bloomCtx] : [ctx];
  for (const surface of surfaces) {
    surface.save();
    surface.translate(centerX, centerY);
    surface.scale(scale, scale);
    surface.rotate(rotation);
  }
  ctx.lineWidth = 0.85;
  ctx.strokeStyle = 'rgba(207,230,255,0.32)';
  for (let index = 0; index < links.length; index++) {
    const [from, to] = links[index];
    const progress = smooth(prog(time - index * stagger, startTime, startTime + linkDuration));
    const [startX, startY] = stars[from];
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(lerp(startX, stars[to][0], progress), lerp(startY, stars[to][1], progress));
    ctx.stroke();
  }
  for (let index = 0; index < stars.length; index++) {
    const [starX, starY] = stars[index];
    const light = prog(time - index * stagger, startTime, startTime + starDuration) * (0.68 + 0.15 * Math.sin(time * 3 + index));
    const radius = majorIndices.includes(index) ? 5 : 2.6;
    if (bloomCtx) storyGlow(bloomCtx, starX, starY, radius * 4, rgb, light * 0.6);
    drawStar4(ctx, starX, starY, radius, radius * 0.28, `rgba(229,244,255,${light})`);
  }
  if (bloomCtx) bloomCtx.restore();
  ctx.restore();
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function drawStar4(ctx, cx, cy, outerR, innerR, color, rot = 0) {
  ctx.save();
  ctx.translate(cx, cy);
  if (rot) ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? outerR : innerR;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

export function drawVignette(ctx, W, H, strength = 0.64) {
  const rg = ctx.createRadialGradient(W * 0.5, H * 0.48, Math.min(W, H) * 0.28, W * 0.5, H * 0.5, Math.max(W, H) * 0.75);
  rg.addColorStop(0, 'rgba(0,0,0,0)');
  rg.addColorStop(0.68, `rgba(0,0,0,${(strength * 0.35).toFixed(3)})`);
  rg.addColorStop(1, `rgba(0,0,0,${strength.toFixed(3)})`);
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, W, H);
}

let _grainCanvas = null;
function getGrainCanvas(createCanvas) {
  if (!createCanvas && _grainCanvas) return _grainCanvas;
  const c = createCanvas ? createCanvas(256, 256) : document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  if (g && g.createImageData && g.putImageData) {
    const img = g.createImageData(256, 256);
    const rng = mulberry32(90210);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(rng() * 255);
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 28;
    }
    g.putImageData(img, 0, 0);
  }
  if (!createCanvas) _grainCanvas = c;
  return c;
}

export function drawFilmGrain(ctx, W, H, alpha = 0.13, shiftSeed = 0, options) {
  const gc = getGrainCanvas(options?.createCanvas);
  const ox = ((shiftSeed * 73) % 256);
  const oy = ((shiftSeed * 131) % 256);
  ctx.save();
  ctx.globalAlpha = alpha;
  const pat = ctx.createPattern(gc, 'repeat');
  ctx.fillStyle = pat;
  ctx.translate(-ox, -oy);
  ctx.fillRect(ox, oy, W + 256, H + 256);
  ctx.restore();
}
