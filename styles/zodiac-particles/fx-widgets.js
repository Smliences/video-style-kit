/**
 * video-style-kit — styles/zodiac-particles/fx-widgets.js
 * Standalone Canvas 2D motifs. fr = { x: ctx, W, H, t } with t in seconds.
 * Anchor x/y in pixels, scale relative to the shorter canvas side.
 */
import { clamp, lerp, smooth } from '../../core/math.js';
import { getZodiacTheme } from './themes.js';
import { createStarRandom } from './models.js';

const { sin, cos, abs, min } = Math;
const TAU = 2 * Math.PI;
const sat = (value) => clamp(value, 0, 1);
const cache = new WeakMap();
const SEED_LIMIT = 16;

// Keep immutable samples and sprite tiles local to each rendering context.
function resources(ctx, seed) {
  if (!Number.isSafeInteger(seed)) throw new TypeError('Expected an integer seed');
  let state = cache.get(ctx);
  if (!state) {
    state = { bloom: new Map(), stars: new Map(), dots: new Map(), samples: new Map() };
    cache.set(ctx, state);
  }
  // Map insertion order tracks recency across motifs sharing this canvas.
  const { samples } = state;
  let seeds = samples.get(seed);
  if (seeds) {
    samples.delete(seed);
  } else {
    const rng = createStarRandom(seed);
    seeds = Array.from({ length: 2180 }, () => Array.from({ length: 6 }, rng));
    if (samples.size >= SEED_LIMIT) samples.delete(samples.keys().next().value);
  }
  samples.set(seed, seeds);
  return { state, seeds };
}

function tileFor(ctx, size) {
  const tile = ctx.canvas.ownerDocument.createElement('canvas');
  tile.width = tile.height = size;
  return tile;
}

// Rasterize the two exponential lobes of the point fragment shader once per tint.
function dotSprite(ctx, color) {
  const tile = tileFor(ctx, 64);
  const g = tile.getContext('2d');
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  for (let i = 0; i <= 32; i++) {
    const r2 = (i / 32) ** 2;
    const alpha = sat(1.14 * Math.exp(-36 * r2) + 0.49 * Math.exp(-5.8 * r2));
    grad.addColorStop(
      i / 32,
      color +
        Math.round(alpha * 255)
          .toString(16)
          .padStart(2, '0'),
    );
  }
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  return tile;
}

function widget(fr, options, draw) {
  const { x: g, W, H, t = 0 } = fr;
  const { x = W / 2, y = H / 2, scale = 1, theme = 'a', seed = 91342 } = options;
  const unit = (min(W, H) / 1080) * scale;
  const c = getZodiacTheme(theme);
  const { state, seeds } = resources(g, seed);
  const colors = [c.blue, c.ice, c.metal, c.fire];
  function speck(x, y, r, tone) {
    const color = colors[tone];
    if (!state.dots.has(color)) state.dots.set(color, dotSprite(g, color));
    g.drawImage(state.dots.get(color), x - r, y - r, 2 * r, 2 * r);
  }
  g.save();
  try {
    g.translate(x, y);
    g.scale(unit, unit);
    g.globalCompositeOperation = 'lighter';
    return draw({ g, t, c, state, speck, seeds });
  } finally {
    g.restore();
  }
}

function layer(ctx, a, paint, blend) {
  if (a <= 0.001) return;
  ctx.save();
  ctx.globalAlpha *= sat(a);
  if (blend) ctx.globalCompositeOperation = blend;
  paint();
  ctx.restore();
}
function line(ctx, x, y, X, Y, color, w = 1, a = 1) {
  const opacity = ctx.globalAlpha;
  ctx.globalAlpha *= sat(a);
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(X, Y);
  ctx.stroke();
  ctx.globalAlpha = opacity;
}
function oval(ctx, x, y, rx, ry, angle, color, w, a, from = 0, to = TAU) {
  if (rx <= 0 || ry <= 0) return;
  const opacity = ctx.globalAlpha;
  ctx.globalAlpha *= sat(a);
  ctx.lineWidth = w;
  ctx.strokeStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, angle, from, to);
  ctx.stroke();
  ctx.globalAlpha = opacity;
}
function bloomMap(g, color) {
  const tile = tileFor(g, 256);
  const ctx = tile.getContext('2d');
  const grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  grad.addColorStop(0, color);
  grad.addColorStop(0.2, color + 'a3');
  grad.addColorStop(0.52, color + '3b');
  grad.addColorStop(1, color + '00');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  cache.get(g).bloom.set(color, tile);
  return tile;
}
function glow(ctx, x, y, w, h, color, a) {
  if (w < 0.1 || h < 0.1 || a < 0.002) return;
  const opacity = ctx.globalAlpha;
  ctx.globalAlpha *= sat(a);
  ctx.drawImage(cache.get(ctx).bloom.get(color) || bloomMap(ctx, color), x - w, y - h, 2 * w, 2 * h);
  ctx.globalAlpha = opacity;
}
function makeStar(g, color) {
  const tile = tileFor(g, 128);
  const ctx = tile.getContext('2d');
  const alpha = ctx.globalAlpha;
  ctx.globalAlpha = 0.31;
  ctx.drawImage(cache.get(g).bloom.get(color) || bloomMap(g, color), 0, 0, 128, 128);
  ctx.globalAlpha = alpha;
  ctx.translate(64, 64);
  ctx.scale(51, 51);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -1);
  ctx.quadraticCurveTo(0.038, -0.04, 1, 0);
  ctx.quadraticCurveTo(0.038, 0.04, 0, 1);
  ctx.quadraticCurveTo(-0.038, 0.04, -1, 0);
  ctx.quadraticCurveTo(-0.038, -0.04, 0, -1);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, 0.098, 0, TAU);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  cache.get(g).stars.set(color, tile);
  return tile;
}
function star(ctx, x, y, r, color, a = 1, stretch = 1) {
  if (a <= 0 || r < 1) return;
  const opacity = ctx.globalAlpha,
    ry = 1.25 * r,
    rx = ry * stretch;
  ctx.globalAlpha *= sat(a);
  ctx.drawImage(cache.get(ctx).stars.get(color) || makeStar(ctx, color), x - rx, y - ry, rx * 2, ry * 2);
  if (r < 11) {
    ctx.fillStyle = color;
    ctx.fillRect(x - 0.95, y - 0.95, 1.9, 1.9);
  }
  ctx.globalAlpha = opacity;
}
function beam(ctx, x, y, r, col, a = 1, thickness = 1) {
  layer(
    ctx,
    a,
    () => {
      glow(ctx, x, y, r, 0.021 * r * thickness, col, 0.28);
      glow(ctx, x, y, r, 3.6 * thickness, col, 0.85);
      glow(ctx, x, y, r * 0.68, 1.5 * thickness, '#ffffff', 0.87);
    },
    'lighter',
  );
}
function numeral(g, text, x, y, size, col, align) {
  g.save();
  g.fillStyle = col;
  g.textAlign = align;
  g.textBaseline = 'middle';
  g.font = 'italic bold ' + size + 'px Georgia,"Times New Roman",serif';
  g.shadowBlur = 14;
  g.shadowColor = '#000814';
  g.fillText(text, x, y, align === 'center' ? 240 : 220);
  g.restore();
}

/** Draw a pulsating particle heart with two counter-tilted orbital wakes. */
export function drawParticleHeart(fr, options = {}) {
  const beat = sat(options.beat ?? 0);
  widget(fr, options, ({ g, t, c, seeds, speck }) => {
    const swell = 1 + 0.073 * beat + 0.021 * sin(t * 9);
    g.scale(swell, swell);
    glow(g, 0, 0, 331, 246, c.deep, 0.54);
    glow(g, 0, -25, 227, 201, c.blue, 0.23);
    for (let i = 0; i < 2180; i++) {
      const [u, v, z, b, h, k] = seeds[i];
      const a = TAU * u + t * 0.1,
        rad = 0.42 + 0.58 * v ** 0.18;
      const d = (1 + 0.05 * sin(a * 5 + t * 4) * v) * rad;
      const x = 178 * sin(a) ** 3 * d + (z - 0.5) * (16 + 41 * h ** 5);
      const y =
        -11 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) * d - 12 + (b - 0.5) * (13 + 36 * h ** 4);
      speck(x, y, 2.5 + 6.5 * k, v > 0.81 ? (u > 0.42 ? 3 : 1) : b > 0.83 ? 1 : 0);
    }
    for (const side of [-1, 1]) {
      g.save();
      g.rotate(side * (0.37 + 0.074 * cos(t * 1.7)));
      const col = side > 0 ? c.fire : c.ice,
        rx = 305,
        ry = 93;
      oval(g, 0, 0, rx, ry, 0, col, 1.75, 0.74);
      oval(g, 0, 0, rx + 7, ry + 5, 0, col, 1, 0.34, 0.75, 3.86);
      const a = t * 2.22 + side * 1.15;
      for (let j = 0; j < 117; j++) {
        const p = a - (0.92 * j) / 117;
        speck(rx * cos(p), ry * sin(p), 6 * (1 - j / 117), side > 0 ? 2 : 0);
      }
      star(g, rx * cos(a), ry * sin(a), 27, col);
      glow(g, rx * cos(a), ry * sin(a), 40, 40, col, 0.68);
      g.restore();
    }
  });
}

/** Linear approach with a short power-law brake. Clamp before the fractional power. */
export function brakingProgress(progress) {
  if (!Number.isFinite(progress)) throw new RangeError('Expected finite progress');
  const q = sat(progress);
  return q < 0.83 ? q * 1.1 : 1 - 0.087 * ((1 - q) / 0.17) ** 2.15;
}

/**
 * Draw a ruler and return its rounded reading. Set target below maximum to stop
 * before the final tick. Progress and kick (the brake flash) are independent.
 */
export function drawBrakingRuler(fr, options = {}) {
  const { progress = 0, maximum = 100, target = maximum, unit = 'cm', kick = 0 } = options;
  if (![maximum, target, kick].every(Number.isFinite) || maximum <= 0 || target < 0 || target > maximum)
    throw new RangeError('Invalid ruler range or progress');
  const p = brakingProgress(progress);
  const fraction = (target / maximum) * p;
  const value = Math.round(target * p);
  const flash = sat(kick);
  return widget(fr, options, ({ g, c, seeds, speck }) => {
    // Local design coordinates keep tick lengths independent of the aspect ratio.
    const start = -353,
      end = 353,
      y = 58,
      head = lerp(start, end, fraction);
    glow(g, -17, -6, 411, 212, c.deep, 0.24);
    numeral(g, value, -22, -82, 176, c.fire, 'center');
    numeral(g, unit, 111, -53, 60, c.fire, 'left');
    for (let j = 0; j <= 100; j++) {
      const x = lerp(start, end, j / 100),
        l = j % 10 === 0 ? 51 : j % 5 === 0 ? 33 : 16;
      line(
        g,
        x,
        y - l,
        x,
        y - 6,
        j <= fraction * 100 ? c.fire : c.ice,
        j % 10 ? 1.6 : 2.4,
        j <= fraction * 100 ? 0.98 : 0.39,
      );
    }
    line(g, start, y, end, y, c.ice, 2, 0.54);
    line(g, start, y, head, y, c.blue, 7, 0.85);
    line(g, start, y, head, y, c.ice, 2, 0.86);
    glow(g, head, y, 88 + 58 * flash, 54 + 31 * flash, c.blue, 0.73);
    star(g, head, y, 40 + 32 * flash, c.fire, 1, 0.72);
    beam(g, head, y, 137, c.ice, 0.68 + 0.31 * flash);
    for (let j = 0; j < 225; j++) {
      const [u, v, h, k] = seeds[j];
      speck(head - (8 + 218 * u ** 2) * p, y + (v - 0.5) * (15 + 79 * u), 1.8 + 5 * h, k < 0.65 ? 0 : 2);
    }

    return value;
  });
}
function pathSamples(doc, d, n) {
  const path = doc.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', d);
  const length = path.getTotalLength();
  return Array.from({ length: n }, (_, j) => {
    const pt = path.getPointAtLength((j * length) / n);
    return [pt.x, pt.y];
  });
}

/** Mirror two particle outlines. Progress moves them together, spark lights the gap. */
export function drawParticleProfiles(fr, options = {}) {
  const q = smooth(options.progress ?? 0);
  const spark = sat(options.spark ?? 0);
  const gap = 110 * (1 - q) - 7;
  widget(fr, options, ({ g, c, t, state, seeds, speck }) => {
    const doc = g.canvas.ownerDocument;
    const profile = (state.profile ??= pathSamples(
      doc,
      'M-255 186 Q-164 130 -188 63 C-307 -119 -201 -261 -97 -214 Q-38 -199 -55 -116 Q-56 -98 -46 -82 L-18 -46 Q-10 -38 -34 -33 Q-38 -26 -17 -14 Q-5 -10 -23 -4 Q-11 7 -26 12 Q-38 17 -38 39 Q-44 70 -94 64 Q-125 79 -68 163',
      1450,
    ));
    const eyelid = (state.eyelid ??= pathSamples(doc, 'M-128 -91 Q-91 -67 -59 -80 M-129 -111 Q-96 -126 -62 -115', 170));
    for (const side of [-1, 1]) {
      g.save();
      g.translate(-side * gap, 0);
      g.scale(side, 1);
      const warm = side === -1;
      glow(g, -134, -42, 185, 219, warm ? c.metal : c.blue, 0.24);
      for (let j = 0; j < profile.length + eyelid.length; j++) {
        const [x, y] = j < profile.length ? profile[j] : eyelid[j - profile.length];
        const [u, z, k, h, b] = seeds[j];
        const d = j < profile.length ? min(1, abs(x) * 0.015) : 0.17;
        const dx = x - 58 * u ** 5 * d + (z - 0.5) * 9 + 1.66 * sin(t * 2 + b * TAU);
        const dy = y + (k - 0.5) * (6 + u * 16 * d);
        speck(dx, dy, 2.1 + 5.6 * h, b > 0.82 ? (warm ? 3 : 1) : warm ? 2 : 0);
      }
      g.restore();
    }
    glow(g, 0, -8, 104, 83, c.metal, 0.28 + 0.7 * spark);
    beam(g, 0, -8, 199, c.fire, 0.17 + 0.76 * spark);
    star(g, 0, -8, 13 + 54 * spark, c.fire, 0.67 + 0.33 * q);
  });
}

/** Draw one anamorphic eye spark at the supplied anchor. Use side = -1 or 1 for the ghosts. */
export function drawAnamorphicEye(fr, options = {}) {
  const { side = 1, closeUp = false, radius = 60 } = options;
  if (!Number.isFinite(radius) || radius <= 0) return;
  const beat = sat(options.beat ?? 0),
    flare = sat(options.flare ?? 0);
  const power = closeUp ? 0.76 + 0.23 * beat : 0.8 + 0.17 * beat;
  const size = clamp(radius, 6, 151);
  widget(fr, options, ({ g, t, c }) => {
    const x = 0,
      y = 0;
    glow(g, x, y, size * 1.45, size * 0.83, c.blue, 0.36 * power);
    glow(g, x, y, size * 0.58, size * 0.42, c.metal, 0.59 * power);
    beam(g, x, y, size * 2.33, c.fire, power * (closeUp ? 0.92 : 0.65), closeUp ? 1.14 : 0.72);
    star(g, x, y, size * 0.55 * (1 + 0.21 * beat), c.fire, 0.93, 1.42);
    if (closeUp) {
      oval(g, x, y, size * 0.234, size * 0.237, 0, c.fire, 1.85, 0.81);
      oval(g, x, y, size * 0.18, size * 0.18, 0, c.ice, 0.94, 0.72);
      for (let j = 0; j < 50; j++) {
        const angle = j * 2.399 + t * 0.28;
        const r = size * (0.19 + 0.068 * sin(4.15 * j));
        g.fillStyle = j % 3 ? c.fire : c.ice;
        g.fillRect(x + r * cos(angle), y + r * sin(angle), 1.8, 1.8);
      }
      star(g, x - 8, y - 7, 14, '#ffffff', power);
    }
    if (flare > 0.002) {
      beam(g, x, y, min(682, (size / 0.19) * 2.18), c.blue, flare, 1.05);
      beam(g, x, y, 340, c.ice, flare, 0.48);
      glow(g, x, y, 82, 23, c.blue, flare * 0.47);
      star(g, x, y, 39, c.ice, flare, 2.6);
      glow(g, x, y, 17, 13, '#ffffff', flare);
      for (let k = 1; k <= 3; k++)
        glow(g, x + side * (124 * k + 4), y + 1.6 * k, 12 * k, 1.4 + k, c.blue, (0.34 * flare) / k);
    }
  });
}
