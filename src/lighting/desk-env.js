// Smliences/video-style-kit v2.1 — Shared Lighting, Cached Textures, Themes & Night Desk Environment

export function mulberry32(seed) {
  let a = seed;
  return function () {
    let t = (a += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, p) => a + (b - a) * p;
export const smooth = (x) => { const c = clamp(x, 0, 1); return c * c * (3 - 2 * c); };
export const seg = (t, a, b) => smooth((t - a) / (b - a));
const clampByte = (v) => Math.max(0, Math.min(255, Math.round(v)));

/** Per-context WeakMap cache for CanvasPattern (eliminates per-frame GC allocation) */
const _patternCache = new WeakMap();
export function getCachedPattern(ctx, source, repetition = 'repeat') {
  if (!ctx || !source) return null;
  let ctxMap = _patternCache.get(ctx);
  if (!ctxMap) {
    ctxMap = new WeakMap();
    _patternCache.set(ctx, ctxMap);
  }
  let pat = ctxMap.get(source);
  if (!pat) {
    pat = ctx.createPattern(source, repetition);
    ctxMap.set(source, pat);
  }
  return pat;
}

/** Mood color themes (default 'warmNight' matches IMG_8300 1:1) */
export const DESK_THEMES = {
  warmNight: {
    wall: ['#18212e', '#212a35', '#1a212a', '#13181f'],
    sky: ['#142139', '#22375a', '#2f4972'],
    moonHaze: 'rgba(182, 214, 255, 0.24)',
    wallBounce0: [255, 206, 134],
    wallBounce1: [210, 148, 84],
    poolWide: [[248, 182, 98], [196, 132, 66], [98, 62, 32]],
    poolCore: [[255, 214, 142], [242, 178, 96]],
    cone: [[255, 238, 198], [248, 218, 164], [235, 192, 128]],
    halation: [[255, 244, 210], [255, 202, 132]],
    dustRgb: '255, 250, 236',
    vigRgb: '6, 5, 7',
    lampInner: ['#fffdf2', '#fff3cf', '#fae0a2', '#ecc378'],
    lampCore: [[255, 255, 248], [255, 248, 224]],
    lampRefl: [235, 190, 122],
  },
  coldMoon: {
    wall: ['#0f1724', '#162233', '#121b29', '#0c1119'],
    sky: ['#0c172b', '#192f54', '#2a4a78'],
    moonHaze: 'rgba(170, 216, 255, 0.34)',
    wallBounce0: [190, 222, 255],
    wallBounce1: [110, 152, 206],
    poolWide: [[166, 206, 248], [112, 154, 208], [52, 78, 118]],
    poolCore: [[212, 236, 255], [156, 198, 242]],
    cone: [[218, 238, 255], [176, 212, 248], [128, 172, 224]],
    halation: [[232, 246, 255], [164, 208, 250]],
    dustRgb: '226, 242, 255',
    vigRgb: '4, 6, 10',
    lampInner: ['#f5fbff', '#dceeff', '#b4d6fa', '#84b4ea'],
    lampCore: [[245, 252, 255], [210, 236, 255]],
    lampRefl: [152, 196, 240],
  },
  dawn: {
    wall: ['#221d2a', '#2d2633', '#241f29', '#19151d'],
    sky: ['#2a2645', '#584463', '#a66b6e'],
    moonHaze: 'rgba(255, 192, 164, 0.28)',
    wallBounce0: [255, 202, 162],
    wallBounce1: [216, 146, 114],
    poolWide: [[252, 184, 126], [204, 134, 92], [110, 68, 52]],
    poolCore: [[255, 220, 172], [244, 180, 128]],
    cone: [[255, 234, 206], [248, 206, 168], [228, 174, 136]],
    halation: [[255, 242, 218], [252, 196, 146]],
    dustRgb: '255, 246, 234',
    vigRgb: '8, 5, 8',
    lampInner: ['#fffaf5', '#ffebd9', '#f8cca8', '#e6a57c'],
    lampCore: [[255, 250, 245], [255, 232, 212]],
    lampRefl: [240, 178, 134],
  },
};

const rgba = (rgb, a) => `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a})`;

/** Pre-bake procedural matte film grain, cotton paper fibers, walnut wood grain & terracotta clay speckle */
export function createDeskTextures(seed = 83007) {
  const rng = mulberry32(seed);

  const grainCanvas = document.createElement('canvas');
  grainCanvas.width = 160; grainCanvas.height = 160;
  const gCtx = grainCanvas.getContext('2d');
  const gImg = gCtx.createImageData(160, 160);
  for (let i = 0; i < gImg.data.length; i += 4) {
    const v = 128 + (rng() - 0.5) * 30;
    gImg.data[i] = gImg.data[i + 1] = gImg.data[i + 2] = v;
    gImg.data[i + 3] = 255;
  }
  gCtx.putImageData(gImg, 0, 0);

  const paperTex = document.createElement('canvas');
  paperTex.width = 128; paperTex.height = 128;
  const pCtx = paperTex.getContext('2d');
  const pImg = pCtx.createImageData(128, 128);
  for (let i = 0; i < pImg.data.length; i += 4) {
    const n = (rng() - 0.5) * 16;
    pImg.data[i] = clampByte(247 + n);
    pImg.data[i + 1] = clampByte(240 + n);
    pImg.data[i + 2] = clampByte(226 + n);
    pImg.data[i + 3] = 255;
  }
  pCtx.putImageData(pImg, 0, 0);
  pCtx.strokeStyle = 'rgba(176, 154, 122, 0.085)';
  pCtx.lineWidth = 0.7;
  for (let i = 0; i < 48; i++) {
    const x = rng() * 128, y = rng() * 128, len = 4 + rng() * 9, ang = rng() * Math.PI;
    pCtx.beginPath(); pCtx.moveTo(x, y); pCtx.lineTo(x + Math.cos(ang) * len, y + Math.sin(ang) * len); pCtx.stroke();
  }

  const woodTex = document.createElement('canvas');
  woodTex.width = 320; woodTex.height = 180;
  const wCtx = woodTex.getContext('2d');
  wCtx.fillStyle = '#2d2219';
  wCtx.fillRect(0, 0, 320, 180);
  for (let y = 0; y < 180; y += 2) {
    const wave = Math.sin(y * 0.14) * 5 + Math.cos(y * 0.045) * 8;
    const tone = rng() > 0.5 ? `rgba(255, 222, 178, ${0.015 + rng() * 0.018})` : `rgba(10, 6, 3, ${0.028 + rng() * 0.032})`;
    wCtx.strokeStyle = tone;
    wCtx.lineWidth = 1 + rng() * 2.2;
    wCtx.beginPath();
    wCtx.moveTo(0, y);
    wCtx.bezierCurveTo(100, y + wave * 0.5, 220, y - wave * 0.4, 320, y);
    wCtx.stroke();
  }
  wCtx.fillStyle = 'rgba(12, 7, 4, 0.12)';
  for (let i = 0; i < 240; i++) {
    wCtx.fillRect(rng() * 320, rng() * 180, 4 + rng() * 14, 0.8);
  }

  const clayTex = document.createElement('canvas');
  clayTex.width = 96; clayTex.height = 96;
  const cCtx = clayTex.getContext('2d');
  const cImg = cCtx.createImageData(96, 96);
  for (let i = 0; i < cImg.data.length; i += 4) {
    const v = 128 + (rng() - 0.5) * 50;
    cImg.data[i] = clampByte(v + 12);
    cImg.data[i + 1] = clampByte(v - 4);
    cImg.data[i + 2] = clampByte(v - 14);
    cImg.data[i + 3] = 255;
  }
  cCtx.putImageData(cImg, 0, 0);

  const coneDust = Array.from({ length: 140 }, (_, idx) => {
    const isBright = idx < 52;
    const u = 0.03 + Math.pow(rng(), 1.35) * 0.66;
    return {
      u,
      v: 0.06 + rng() * 0.88,
      r: isBright ? (0.55 + rng() * 0.55) : (0.38 + rng() * 0.42),
      phase: rng() * Math.PI * 2,
      phase2: rng() * Math.PI * 2,
      driftX: (rng() - 0.5) * 10,
      driftY: (rng() - 0.5) * 8 - 3,
      twinkleSpd: 1.2 + rng() * 2.6,
      alpha: isBright ? (0.45 + rng() * 0.48) : (0.20 + rng() * 0.30),
    };
  });

  return { grainCanvas, paperTex, woodTex, clayTex, coneDust };
}

/** Physically grounded feathered radial contact AO & directional cast shadow */
export function drawFeatheredShadow(ctx, cx, cy, rx, ry, rot, alpha) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, rx * 0.12, 0, 0, rx);
  g.addColorStop(0, `rgba(12, 8, 5, ${alpha})`);
  g.addColorStop(0.55, `rgba(14, 9, 6, ${alpha * 0.58})`);
  g.addColorStop(0.84, `rgba(16, 11, 7, ${alpha * 0.18})`);
  g.addColorStop(1, 'rgba(16, 11, 7, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Subtle satin-lacquer tabletop reflection beneath bright props */
export function drawTableReflection(ctx, cx, cy, rx, ry, colorStr) {
  ctx.save();
  const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rx);
  g.addColorStop(0, colorStr);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Night bedroom wall + shallow-DOF window, stars, drifting cloud & pleated curtain */
export function drawRoomWall(ctx, W, H, S, time, {
  dofBg = 1.2,
  flicker = 1.0,
  theme = 'warmNight',
  lampLight = null,
} = {}) {
  const th = DESK_THEMES[theme] || DESK_THEMES.warmNight;
  const horizonY = H * 0.45;
  const wallGrad = ctx.createLinearGradient(0, 0, W, horizonY);
  wallGrad.addColorStop(0, th.wall[0]);
  wallGrad.addColorStop(0.28, th.wall[1]);
  wallGrad.addColorStop(0.68, th.wall[2]);
  wallGrad.addColorStop(1, th.wall[3]);
  ctx.fillStyle = wallGrad;
  ctx.fillRect(-W * 0.4, -H * 0.4, W * 1.8, horizonY + H * 0.4 + 2);

  const bx = lampLight ? lampLight.bulbCenter.x : 258 * S;
  const by = lampLight ? lampLight.bulbCenter.y : 96 * S;
  const wallBounce = ctx.createRadialGradient(bx, by, 10 * S, bx, by, 275 * S);
  wallBounce.addColorStop(0, rgba(th.wallBounce0, 0.17 * flicker));
  wallBounce.addColorStop(0.48, rgba(th.wallBounce1, 0.065 * flicker));
  wallBounce.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = wallBounce;
  ctx.fillRect(0, 0, W, horizonY);

  ctx.save();
  if (dofBg > 0.2) ctx.filter = `blur(${(dofBg * S).toFixed(2)}px)`;
  const wx = 0, wy = 0, ww = 168 * S, wh = 148 * S;
  const sky = ctx.createLinearGradient(0, 0, 0, wh);
  sky.addColorStop(0, th.sky[0]);
  sky.addColorStop(0.58, th.sky[1]);
  sky.addColorStop(1, th.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(wx, wy, ww, wh);

  const moonHaze = ctx.createRadialGradient(54 * S, 36 * S, 6 * S, 54 * S, 36 * S, 114 * S);
  moonHaze.addColorStop(0, th.moonHaze);
  moonHaze.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = moonHaze;
  ctx.fillRect(wx, wy, ww, wh);

  const cloudX = (32 + time * 3.8) * S;
  const cloudG = ctx.createRadialGradient(cloudX, 74 * S, 4 * S, cloudX, 74 * S, 56 * S);
  cloudG.addColorStop(0, 'rgba(176, 204, 240, 0.14)');
  cloudG.addColorStop(1, 'rgba(176, 204, 240, 0)');
  ctx.fillStyle = cloudG;
  ctx.fillRect(wx, wy, ww, wh);

  [[44, 42, 1.4, 0], [122, 62, 1.15, 1.4], [72, 92, 0.95, 2.6], [136, 28, 1.25, 3.8]].forEach(([sx, sy, sr, ph]) => {
    const a = 0.34 + 0.16 * Math.sin(time * 1.8 + ph);
    ctx.fillStyle = `rgba(224, 240, 255, ${a})`;
    ctx.beginPath(); ctx.arc(sx * S, sy * S, sr * S, 0, Math.PI * 2); ctx.fill();
  });

  ctx.fillStyle = '#111821';
  ctx.fillRect(ww - 10 * S, wy, 10 * S, wh);
  ctx.fillRect(88 * S, wy, 7 * S, wh);
  ctx.fillStyle = '#1b2533';
  ctx.fillRect(wx, wh - 12 * S, ww, 12 * S);
  ctx.fillStyle = 'rgba(180,210,255,0.12)';
  ctx.fillRect(wx, wh - 12 * S, ww, 1.8 * S);

  const sway = Math.sin(time * 1.1) * 3.2 * S;
  const pleats = [
    { x: 128, w: 18, c0: '#2d3d50', c1: '#485d76' },
    { x: 145, w: 20, c0: '#3b4f67', c1: '#5c7590' },
    { x: 164, w: 18, c0: '#293748', c1: '#455b73' },
    { x: 181, w: 22, c0: '#3b4e63', c1: '#5d7388' },
  ];
  pleats.forEach((p, idx) => {
    const g = ctx.createLinearGradient(p.x * S, 0, (p.x + p.w) * S, 0);
    g.addColorStop(0, p.c0);
    g.addColorStop(0.55, p.c1);
    g.addColorStop(1, '#202b3a');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(p.x * S, 0);
    ctx.lineTo((p.x + p.w + 2) * S, 0);
    ctx.quadraticCurveTo((p.x + p.w) * S + sway * (0.6 + idx * 0.12), horizonY * 0.55, (p.x + p.w + 3) * S + sway, horizonY + 8 * S);
    ctx.lineTo((p.x - 1) * S + sway * 0.85, horizonY + 8 * S);
    ctx.closePath();
    ctx.fill();
  });

  const curtainWarm = ctx.createRadialGradient(226 * S, 118 * S, 6 * S, 226 * S, 118 * S, 80 * S);
  curtainWarm.addColorStop(0, rgba(th.wallBounce0, 0.16 * flicker));
  curtainWarm.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = curtainWarm;
  ctx.fillRect(160 * S, 20 * S, 85 * S, horizonY);
  ctx.restore();

  const seamG = ctx.createLinearGradient(0, horizonY - 4 * S, 0, horizonY + 5 * S);
  seamG.addColorStop(0, 'rgba(0,0,0,0)');
  seamG.addColorStop(0.5, 'rgba(0,0,0,0.40)');
  seamG.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = seamG;
  ctx.fillRect(-W * 0.4, horizonY - 4 * S, W * 1.8, 9 * S);
}

/** 3/4 High-angle trapezoidal walnut desk with visible left receding edge & spotlight pool (prop reflections live in prop modules) */
export function drawWalnutDesk(ctx, W, H, S, woodTex, {
  flicker = 1.0,
  theme = 'warmNight',
  poolX = null,
  poolY = null,
  lampLight = null,
} = {}) {
  const th = DESK_THEMES[theme] || DESK_THEMES.warmNight;
  const horizonY = H * 0.45;
  ctx.fillStyle = '#0d0b0a';
  ctx.fillRect(-W * 0.4, horizonY, W * 1.8, H - horizonY + H * 0.4);

  function deskPath() {
    ctx.beginPath();
    ctx.moveTo(136 * S, horizonY);
    ctx.lineTo(W + 180 * S, horizonY);
    ctx.lineTo(W + 240 * S, H + 120 * S);
    ctx.lineTo(22 * S, H + 120 * S);
    ctx.closePath();
  }

  const deskGrad = ctx.createLinearGradient(0, horizonY, 0, H);
  deskGrad.addColorStop(0, '#1c1610');
  deskGrad.addColorStop(0.35, '#261d15');
  deskGrad.addColorStop(0.75, '#1c150f');
  deskGrad.addColorStop(1, '#110d09');
  ctx.fillStyle = deskGrad;
  deskPath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(110, 84, 58, 0.22)';
  ctx.lineWidth = 2 * S;
  ctx.beginPath(); ctx.moveTo(136 * S, horizonY); ctx.lineTo(22 * S, H + 120 * S); ctx.stroke();

  if (woodTex) {
    ctx.save();
    ctx.globalAlpha = 0.24;
    deskPath();
    ctx.clip();
    const woodPat = getCachedPattern(ctx, woodTex, 'repeat');
    ctx.translate(0, horizonY);
    ctx.scale(1.6 * S, 0.9 * S);
    ctx.fillStyle = woodPat;
    ctx.fillRect(-W * 0.4, 0, W * 1.8, H * 1.2);
    ctx.restore();
  }

  const autoPoolX = lampLight ? (lampLight.bulbCenter.x + (lampLight.flipX ? -170 : 170) * S * (lampLight.scale || 1)) : 438 * S;
  const autoPoolY = lampLight ? (lampLight.bulbCenter.y + 339 * S * (lampLight.scale || 1)) : 425 * S;
  const px = poolX !== null ? poolX * S : autoPoolX;
  const py = poolY !== null ? poolY * S : autoPoolY;
  const poolWide = ctx.createRadialGradient(px, py, 14 * S, px, py, 390 * S);
  poolWide.addColorStop(0, rgba(th.poolWide[0], 0.46 * flicker));
  poolWide.addColorStop(0.38, rgba(th.poolWide[1], 0.24 * flicker));
  poolWide.addColorStop(0.72, rgba(th.poolWide[2], 0.08 * flicker));
  poolWide.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = poolWide;
  ctx.fillRect(-W * 0.2, horizonY, W * 1.4, H - horizonY + 40 * S);

  const poolCore = ctx.createRadialGradient(px + 10 * S, py + 5 * S, 8 * S, px + 10 * S, py + 5 * S, 195 * S);
  poolCore.addColorStop(0, rgba(th.poolCore[0], 0.34 * flicker));
  poolCore.addColorStop(0.55, rgba(th.poolCore[1], 0.12 * flicker));
  poolCore.addColorStop(1, rgba(th.poolCore[1], 0));
  ctx.fillStyle = poolCore;
  ctx.fillRect(px - 200 * S, py - 195 * S, 470 * S, 310 * S);
}

/** Crisp-soft diagonal Tyndall volumetric shaft + 140 fine micro-dust specks; auto-tracks lampLight if passed */
export function drawTyndallCone(ctx, S, time, coneDust, {
  flicker = 1.0,
  theme = 'warmNight',
  lampLight = null,
} = {}) {
  const th = DESK_THEMES[theme] || DESK_THEMES.warmNight;
  ctx.save();

  // Derive beam anchor from lampLight when provided (auto-tracks move/scale/flipX/headAngle)
  let lx1, ly1, lx2, ly2, rx1, ry1, rx2, ry2, hx, hy, sc;
  if (lampLight) {
    sc = lampLight.scale || 1;
    lx1 = lampLight.rimLeft.x;  ly1 = lampLight.rimLeft.y;
    lx2 = lampLight.rimRight.x; ly2 = lampLight.rimRight.y;
    hx = lampLight.bulbCenter.x; hy = lampLight.bulbCenter.y;
    // Perpendicular beam direction pointing out of lamp shade opening
    const dx = lx2 - lx1, dy = ly2 - ly1;
    const len = Math.hypot(dx, dy) || 1;
    // Outward normal (downward into desk)
    let nx = -dy / len, ny = dx / len;
    if (ny < 0) { nx = -nx; ny = -ny; }
    const tx = dx / len, ty = dy / len;
    const beamLen = 420 * S * sc;
    const spreadL = 135 * S * sc;
    const spreadR = 265 * S * sc;
    rx1 = lx1 + nx * beamLen - tx * spreadL;
    ry1 = ly1 + ny * beamLen - ty * spreadL;
    rx2 = lx2 + nx * beamLen + tx * spreadR;
    ry2 = ly2 + ny * beamLen + ty * spreadR;
  } else {
    sc = 1;
    lx1 = 202 * S; ly1 = 126 * S;
    lx2 = 308 * S; ly2 = 70 * S;
    rx1 = 76 * S;  ry1 = 485 * S;
    rx2 = 760 * S; ry2 = 435 * S;
    hx = 268 * S;  hy = 86 * S;
  }

  const midTopX = (lx1 + lx2) * 0.5, midTopY = (ly1 + ly2) * 0.5;
  const midBotX = (rx1 + rx2) * 0.5, midBotY = (ry1 + ry2) * 0.5;

  // Layer 1: Clean softly-feathered main volumetric shaft (4.5px edge matches IMG_8300)
  ctx.save();
  ctx.filter = `blur(${Math.max(2, Math.round(4.5 * S))}px)`;
  const tyndall = ctx.createLinearGradient(midTopX, midTopY, midBotX, midBotY);
  tyndall.addColorStop(0, rgba(th.cone[0], 0.21 * flicker));
  tyndall.addColorStop(0.32, rgba(th.cone[1], 0.12 * flicker));
  tyndall.addColorStop(0.68, rgba(th.cone[2], 0.045 * flicker));
  tyndall.addColorStop(1, rgba(th.cone[2], 0));
  ctx.fillStyle = tyndall;
  ctx.beginPath();
  ctx.moveTo(lx1, ly1); ctx.lineTo(lx2, ly2); ctx.lineTo(rx2, ry2); ctx.lineTo(rx1, ry1); ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Layer 2: Softly feathered outer volumetric scatter (no hard diagonal seam)
  ctx.save();
  ctx.filter = `blur(${Math.max(4, Math.round(12 * S))}px)`;
  const softHaze = ctx.createLinearGradient(midTopX, midTopY, midBotX, midBotY);
  softHaze.addColorStop(0, rgba(th.cone[0], 0.13 * flicker));
  softHaze.addColorStop(0.48, rgba(th.cone[1], 0.055 * flicker));
  softHaze.addColorStop(1, rgba(th.cone[2], 0));
  ctx.fillStyle = softHaze;
  ctx.beginPath();
  ctx.moveTo(lx1 - 4 * S * sc, ly1);
  ctx.lineTo(lx2 + 4 * S * sc, ly2);
  ctx.lineTo(rx2 + 28 * S * sc, ry2 + 24 * S * sc);
  ctx.lineTo(rx1 - 12 * S * sc, ry1 + 16 * S * sc);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Layer 3: Warm lens halation halo at bulb mouth
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const halR = 126 * S * sc;
  const halation = ctx.createRadialGradient(hx, hy, 8 * S * sc, hx, hy, halR);
  halation.addColorStop(0, rgba(th.halation[0], 0.22 * flicker));
  halation.addColorStop(0.4, rgba(th.halation[1], 0.08 * flicker));
  halation.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halation;
  ctx.beginPath(); ctx.arc(hx, hy, halR, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Layer 4: 140 ultra-fine silver-warm micro-dust specks suspended strictly inside the cone
  if (coneDust && coneDust.length) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    coneDust.forEach((p) => {
      const u = clamp(p.u + Math.sin(time * 0.22 + p.phase) * 0.025, 0.02, 0.74);
      const topX = lerp(lx1, lx2, 0.08 + p.v * 0.84);
      const topY = lerp(ly1, ly2, 0.08 + p.v * 0.84);
      const botX = lerp(rx1, rx2, 0.12 + p.v * 0.76);
      const botY = lerp(ry1, ry2, 0.12 + p.v * 0.76);
      const swirlX = Math.sin(time * 0.8 + p.phase) * p.driftX * S * sc;
      const swirlY = Math.cos(time * 0.65 + p.phase2) * p.driftY * S * sc;
      const px = lerp(topX, botX, u) + swirlX;
      const py = lerp(topY, botY, u) + swirlY;
      const edgeFade = Math.pow(Math.sin(p.v * Math.PI), 0.55);
      const depthFade = clamp(1 - u * 0.85, 0.15, 1);
      const glint = 0.52 + 0.48 * Math.pow(0.5 + 0.5 * Math.sin(time * p.twinkleSpd + p.phase), 2);
      const a = clamp(p.alpha * edgeFade * depthFade * glint, 0, 0.92);
      ctx.fillStyle = `rgba(${th.dustRgb}, ${a})`;
      ctx.beginPath(); ctx.arc(px, py, p.r * S * sc, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
  }
  ctx.restore();
}

/** Moody chiaroscuro perimeter room shadow keeping center focal point bright */
export function drawPerimeterVignette(ctx, W, H, strength = 0.88, theme = 'warmNight') {
  const th = DESK_THEMES[theme] || DESK_THEMES.warmNight;
  ctx.save();
  const vigCx = W * 0.46, vigCy = H * 0.54;
  const vigR0 = Math.min(W, H) * 0.22;
  const vigR1 = Math.max(W, H) * 0.57;
  const vig = ctx.createRadialGradient(vigCx, vigCy, vigR0, vigCx, vigCy, vigR1);
  vig.addColorStop(0, `rgba(${th.vigRgb}, 0)`);
  vig.addColorStop(0.38, `rgba(${th.vigRgb}, ${(0.14 * strength / 0.88).toFixed(3)})`);
  vig.addColorStop(0.68, `rgba(${th.vigRgb}, ${(0.56 * strength / 0.88).toFixed(3)})`);
  vig.addColorStop(0.88, `rgba(${th.vigRgb}, ${(0.78 * strength / 0.88).toFixed(3)})`);
  vig.addColorStop(1, `rgba(${th.vigRgb}, ${strength})`);
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

/** Subtle animated film grain overlay using cached CanvasPattern */
export function drawFilmGrain(ctx, W, H, grainCanvas, time, alpha = 0.034) {
  if (!grainCanvas) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const pat = getCachedPattern(ctx, grainCanvas, 'repeat');
  const ox = Math.floor((time * 24 * 17) % 160);
  const oy = Math.floor((time * 24 * 29) % 160);
  ctx.translate(-ox, -oy);
  ctx.fillStyle = pat;
  ctx.fillRect(ox, oy, W + 160, H + 160);
  ctx.restore();
}
