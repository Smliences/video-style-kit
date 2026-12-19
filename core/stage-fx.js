/**
 * video-style-kit / stage-fx.js
 * Reusable cinematic stage helpers: mood palette blend, volumetric light,
 * film grain tile, vignette, dust motes, and beat shockwave.
 */
(function (global) {
  'use strict';

  function lerp(a, b, t) { return a + (b - a) * t; }
  function mixRGB(a, b, t) {
    return [
      Math.round(lerp(a[0], b[0], t)),
      Math.round(lerp(a[1], b[1], t)),
      Math.round(lerp(a[2], b[2], t)),
    ];
  }

  function createGrainTile(size = 180, variance = 90) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const g = c.getContext('2d');
    const img = g.createImageData(size, size);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 128 + (Math.random() - 0.5) * variance;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    return c;
  }

  function getMoodPalette(moodBlend = 0, rimStrength = 0.85) {
    const skyTop = mixRGB([9, 15, 25], [28, 16, 8], moodBlend);
    const skyBot = mixRGB([26, 46, 70], [88, 52, 20], moodBlend);
    const keyGlow = mixRGB([112, 178, 248], [250, 188, 92], moodBlend);
    const rimRGB = mixRGB([176, 218, 255], [255, 224, 164], moodBlend);
    const bodyRGB = mixRGB([8, 11, 16], [14, 9, 6], moodBlend);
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
      W / 2, H / 2, Math.max(W, H) * 0.72
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, `rgba(0,0,0,${strength})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  }

  function drawFilmGrain(ctx, W, H, grainCanvas, alpha = 0.1) {
    if (alpha <= 0.005 || !grainCanvas) return;
    ctx.save();
    ctx.globalAlpha = alpha;
    const pat = ctx.createPattern(grainCanvas, 'repeat');
    const ox = (Math.random() * grainCanvas.width) | 0;
    const oy = (Math.random() * grainCanvas.height) | 0;
    ctx.translate(-ox, -oy);
    ctx.fillStyle = pat;
    ctx.fillRect(ox, oy, W + grainCanvas.width, H + grainCanvas.height);
    ctx.restore();
  }

  global.VideoStageFX = { createGrainTile, getMoodPalette, drawVignette, drawFilmGrain };
})(typeof window !== 'undefined' ? window : globalThis);
