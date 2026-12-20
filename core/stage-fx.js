/**
 * video-style-kit / stage-fx.js
 * Legacy global IIFE stage helpers for classic `<script>` scenes:
 * parametric mood palette blend, deterministic film grain tile (cached pattern), and vignette.
 */
(function (global) {
  'use strict';

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      let t = (a += 0x6D2B79F5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function lerp(a, b, t) { return a + (b - a) * t; }
  function mixRGB(a, b, t) {
    return [
      Math.round(lerp(a[0], b[0], t)),
      Math.round(lerp(a[1], b[1], t)),
      Math.round(lerp(a[2], b[2], t)),
    ];
  }

  const DEFAULT_COLD = {
    skyTop: [9, 15, 25],
    skyBot: [26, 46, 70],
    keyGlow: [112, 178, 248],
    rimRGB: [176, 218, 255],
    bodyRGB: [8, 11, 16],
  };

  const DEFAULT_WARM = {
    skyTop: [28, 16, 8],
    skyBot: [88, 52, 20],
    keyGlow: [250, 188, 92],
    rimRGB: [255, 224, 164],
    bodyRGB: [14, 9, 6],
  };

  function createGrainTile(size = 180, variance = 90, seed = 1337) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    const img = g.createImageData(size, size);
    const rand = mulberry32(seed);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 128 + (rand() - 0.5) * variance;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  function getMoodPalette(moodBlend = 0, rimStrength = 0.85, { cold = DEFAULT_COLD, warm = DEFAULT_WARM } = {}) {
    const skyTop = mixRGB(cold.skyTop, warm.skyTop, moodBlend);
    const skyBot = mixRGB(cold.skyBot, warm.skyBot, moodBlend);
    const keyGlow = mixRGB(cold.keyGlow, warm.keyGlow, moodBlend);
    const rimRGB = mixRGB(cold.rimRGB, warm.rimRGB, moodBlend);
    const bodyRGB = mixRGB(cold.bodyRGB, warm.bodyRGB, moodBlend);
    return {
      skyTop, skyBot, keyGlow, rimRGB,
      rimCol: `rgba(${rimRGB[0]},${rimRGB[1]},${rimRGB[2]},${Math.max(0, Math.min(1, rimStrength))})`,
      bodyCol: `rgb(${bodyRGB.join(',')})`,
      glowCol: `rgba(${keyGlow[0]},${keyGlow[1]},${keyGlow[2]},0.78)`,
    };
  }

  function drawVignette(ctx, W, H, strength = 0.58) {
    const vig = ctx.createRadialGradient(
      W / 2, H / 2, Math.min(W, H) * 0.34,
      W / 2, H / 2, Math.hypot(W, H) * 0.55
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, `rgba(0,0,0,${strength})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  }

  const _patCache = new WeakMap();
  let _grainStep = 0;
  function getRepeatPattern(ctx, source) {
    let m = _patCache.get(ctx);
    if (!m) { m = new WeakMap(); _patCache.set(ctx, m); }
    let pat = m.get(source);
    if (!pat) { pat = ctx.createPattern(source, 'repeat'); m.set(source, pat); }
    return pat;
  }

  function drawFilmGrain(ctx, W, H, grainCanvas, alpha = 0.1, frameIndex = null) {
    if (alpha <= 0.005 || !grainCanvas) return;
    const step = frameIndex === null ? (_grainStep = (_grainStep + 1) | 0) : frameIndex;
    ctx.save();
    ctx.globalAlpha = alpha;
    const pat = getRepeatPattern(ctx, grainCanvas);
    if (pat) {
      const ox = ((step * 73) % grainCanvas.width + grainCanvas.width) % grainCanvas.width;
      const oy = ((step * 139) % grainCanvas.height + grainCanvas.height) % grainCanvas.height;
      ctx.translate(-ox, -oy);
      ctx.fillStyle = pat;
      ctx.fillRect(ox, oy, W + grainCanvas.width, H + grainCanvas.height);
    }
    ctx.restore();
  }

  global.VideoStageFX = { createGrainTile, getMoodPalette, drawVignette, drawFilmGrain };
})(typeof window !== 'undefined' ? window : globalThis);
