/**
 * video-style-kit — styles/anime-rain-cinema/cinema-fx.js
 * Cinema-grade anime rain-night atmospheric lighting, wet asphalt reflections,
 * raindrop splashes, volumetric lamp cones, optical bokeh, and 35mm post-grade.
 * Zero implicit globals: dimensions are read from fr.W / fr.H and procedural
 * grain/glint assets are lazily cached per context/width.
 */
import { mulberry32, lerp, wrap, getCachedPattern } from '../../core/math.js';
import { rgba, drawSoftEllipseGlow } from '../../core/canvas-dsl.js';
import { applyRainCinemaFinish, createRainNightAssets } from './rain-night-city.js';

const _defaultRainAssets = new Map();
function getDefaultRainAssets(width = 1920, height = 1080) {
  const key = `${width}x${height}`;
  let a = _defaultRainAssets.get(key);
  if (!a) {
    a = createRainNightAssets({ width, height, seedOffset: 42 });
    _defaultRainAssets.set(key, a);
  }
  return a;
}

export { drawSoftEllipseGlow };

let _grainCanvas = null;
function getFilmGrainPattern(ctx) {
  if (!_grainCanvas) {
    _grainCanvas = document.createElement('canvas');
    _grainCanvas.width = 256;
    _grainCanvas.height = 256;
    const gctx = _grainCanvas.getContext('2d');
    const img = gctx.createImageData(256, 256);
    const rand = mulberry32(1665);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = Math.floor(110 + (rand() - 0.5) * 145);
      img.data[i] = v;
      img.data[i + 1] = v;
      img.data[i + 2] = v;
      img.data[i + 3] = 255;
    }
    gctx.putImageData(img, 0, 0);
  }
  return getCachedPattern(ctx, _grainCanvas, 'repeat');
}

// Normalized lens raindrop presets (rx/ry are 0..1 ratios of fr.W/fr.H so both 16:9 and 9:16 stay in-frame)
export const DEFAULT_LENS_DROPS = [
  { rx: 118 / 1920, ry: 145 / 1080, r: 16, speed: 12, ph: 0.1 },
  { rx: 1795 / 1920, ry: 190 / 1080, r: 19, speed: 15, ph: 0.45 },
  { rx: 162 / 1920, ry: 740 / 1080, r: 13, speed: 9, ph: 0.72 },
  { rx: 1742 / 1920, ry: 690 / 1080, r: 14, speed: 11, ph: 0.28 },
  { rx: 1848 / 1920, ry: 420 / 1080, r: 10, speed: 17, ph: 0.85 },
];

const _wetGlintCache = new Map();
function getWetGlints(width = 1920, height = 1080) {
  const key = `${width}x${height}`;
  let arr = _wetGlintCache.get(key);
  if (!arr) {
    const rand = mulberry32(2026);
    const yStart = height * (675 / 1080);
    const ySpan = height * (355 / 1080);
    arr = [];
    for (let i = 0; i < 42; i++) {
      arr.push({
        x: rand() * width,
        y: yStart + rand() * ySpan,
        w: 18 + rand() * 58,
        h: 2.2 + rand() * 3.8,
        ph: rand() * Math.PI * 2,
        sp: 1.8 + rand() * 3.2,
        warm: rand() < 0.55,
      });
    }
    _wetGlintCache.set(key, arr);
  }
  return arr;
}

export function drawCinemaStreetLamp(fr, lx, topY, groundY, scale = 1, t = 0) {
  const x = fr.x;
  const s = scale;
  const poleW = Math.max(3, 8.5 * s);
  const hx = lx + 56 * s;
  const hy = topY + 4 * s;
  const flicker = 0.95 + 0.05 * Math.sin(t * 4.3 + lx * 0.01);

  // Tapered dark pole + wet specular left rim
  fr.path(
    `M ${lx - poleW * 0.55},${groundY} L ${lx - poleW * 0.38},${topY + 12 * s} L ${lx + poleW * 0.38},${topY + 12 * s} L ${lx + poleW * 0.55},${groundY} Z`,
    { fill: '#121B2B' }
  );
  fr.line(lx + poleW * 0.35, topY + 14 * s, lx + poleW * 0.45, groundY, {
    color: '#FBD47C', w: Math.max(1, 1.4 * s), a: 0.28,
  });
  // Base plinth
  fr.rect(lx - poleW * 1.15, groundY - 22 * s, poleW * 2.3, 22 * s, { r: 2 * s, fill: '#0E1624' });

  // Curved gooseneck arm & lamp housing
  fr.path(`M ${lx},${topY + 18 * s} Q ${lx + 8 * s},${topY - 6 * s} ${hx},${hy - 5 * s}`, {
    color: '#172336', w: Math.max(2.5, 5.2 * s),
  });
  fr.path(`M ${hx - 24 * s},${hy - 2 * s} Q ${hx},${hy - 13 * s} ${hx + 24 * s},${hy - 2 * s} Z`, {
    fill: '#182438',
  });

  // Glowing filament bulb + horizontal anamorphic glint
  drawSoftEllipseGlow(x, hx, hy + 2 * s, 32 * s, 12 * s, '#FFF6D4', 0.82 * flicker);
  drawSoftEllipseGlow(x, hx, hy + 2 * s, 125 * s, 4.5 * s, '#FFE7A3', 0.28 * flicker);

  // Feathered wet-asphalt specular sheen directly beneath lamp (100% soft edges)
  drawSoftEllipseGlow(x, hx, groundY + 44 * s, 178 * s, 34 * s, '#FAD072', 0.28 * flicker, { midStop: 0.42 });
  drawSoftEllipseGlow(x, hx, groundY + 122 * s, 96 * s, 88 * s, '#F5B84E', 0.13 * flicker, { midStop: 0.50 });

  // Vertical shimmering wet-asphalt reflection column beneath the lamp
  x.save();
  x.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 8; i++) {
    const f = i / 7;
    const ry = groundY + (22 + f * 155) * s;
    const rw = (58 + f * 48) * s * (0.75 + 0.25 * Math.sin(t * 2.9 + i * 1.7 + lx * 0.02));
    const rxOff = Math.sin(t * 2.3 + i * 1.5) * 8 * s;
    x.fillStyle = rgba('#FCE2A2', (0.16 - f * 0.11) * flicker);
    x.fillRect(hx - rw * 0.5 + rxOff, ry, rw, Math.max(1.5, (2.2 + f * 2.4) * s));
  }
  x.restore();
}

/**
 * Subtle living midnight city windows (gentle late-night lamp & TV-blue breathing glow).
 * Coordinates align with the 1920x1080 rain-night-city reference backdrop.
 */
export function drawLivingCityWindows(fr, t, camX = 0, { alpha = 0.55 } = {}) {
  const x = fr.x;
  const ox = -camX * 0.22;
  const rooms = [
    [215, 298, 22, 14, '#FFE2A4', 0.6], [492, 342, 18, 12, '#8AD8FF', 1.9],
    [765, 286, 20, 14, '#FBD47C', 3.1], [1085, 318, 24, 14, '#7BC8F2', 0.9],
    [1360, 274, 18, 13, '#FFE09E', 2.4], [1645, 336, 22, 14, '#92DBFF', 4.2],
  ];
  x.save();
  x.globalCompositeOperation = 'lighter';
  for (const [rx0, ry, rw, rh, col, ph] of rooms) {
    const rx = rx0 + ox;
    if (rx < -80 || rx > fr.W + 80) continue;
    const flicker = 0.65 + 0.35 * Math.sin(t * 1.4 + ph) * Math.cos(t * 0.7 + ph * 1.7);
    drawSoftEllipseGlow(x, rx + rw * 0.5, ry + rh * 0.5, rw * 2.4, rh * 2.2, col, 0.14 * flicker * alpha, { midStop: 0.45, composite: 'lighter' });
    x.fillStyle = rgba(col, 0.32 * flicker * alpha);
    x.fillRect(rx, ry, rw, rh);
  }
  x.restore();
}

/**
 * Layered nocturnal rain-cloud strata softly backlit by city light pollution.
 * Cloud bank positions align with the 1920x1080 reference sky horizon and wrap horizontally.
 */
export function drawNocturnalRainClouds(fr, t, camX = 0, { alpha = 0.55 } = {}) {
  const x = fr.x;
  const drift = t * 7.5 - camX * 0.08;
  x.save();
  // Soft undulating rain-cloud banks across upper sky
  const banks = [
    { cx: 280, cy: 62, rx: 420, ry: 88, col: '#182842', a: 0.42 },
    { cx: 920, cy: 48, rx: 520, ry: 96, col: '#132036', a: 0.46 },
    { cx: 1580, cy: 74, rx: 460, ry: 92, col: '#182844', a: 0.42 },
    { cx: 610, cy: 118, rx: 380, ry: 68, col: '#243857', a: 0.24 },
    { cx: 1320, cy: 112, rx: 410, ry: 72, col: '#233654', a: 0.24 },
  ];
  for (let i = 0; i < banks.length; i++) {
    const b = banks[i];
    const bx = wrap(b.cx + drift * (0.6 + (i % 2) * 0.4), fr.W + 700) - 350;
    drawSoftEllipseGlow(x, bx, b.cy, b.rx, b.ry, b.col, b.a * alpha, { midStop: 0.52, composite: 'screen' });
  }
  // Subtle warm/cool city-glow underbelly skimming the lower cloud edge
  drawSoftEllipseGlow(x, 420 - camX * 0.06, 152, 460, 56, '#E8B86B', 0.065 * alpha, { midStop: 0.45, composite: 'screen' });
  drawSoftEllipseGlow(x, 1460 - camX * 0.06, 148, 480, 58, '#69BCE8', 0.070 * alpha, { midStop: 0.45, composite: 'screen' });
  x.restore();
}

/**
 * Tactile rainy-night street details: wet storm-drain grates, subtle road lane dashes, & damp fallen leaves.
 * Curb & gutter geometry aligns with the 1920x1080 rain-night-city reference horizon (`yCurb = 674`).
 */
export function drawTactileStreetDetails(fr, t, camX = 0, { yCurb = 674, alpha = 0.78 } = {}) {
  const ox = -camX * 0.48;
  // Wet iron storm-drain grates embedded along the curb gutter with glistening bars
  for (const gx0 of [580, 1340]) {
    const gx = gx0 + ox;
    if (gx < -120 || gx > fr.W + 120) continue;
    fr.path(`M ${gx - 34},${yCurb + 2} L ${gx + 34},${yCurb + 2} L ${gx + 40},${yCurb + 14} L ${gx - 40},${yCurb + 14} Z`, {
      fill: '#0A101B', a: 0.78 * alpha,
    });
    for (let bi = -3; bi <= 3; bi++) {
      const bx = gx + bi * 9.5;
      fr.line(bx, yCurb + 3, bx + bi * 0.8, yCurb + 13, { color: '#4B6688', w: 1.4, a: 0.45 * alpha });
    }
    // Tiny water ripple shimmering right beside the drain
    const cyc = (t * 1.15 + gx0 * 0.01) % 1;
    fr.ellipse(gx, yCurb + 18, 10 + cyc * 28, 2.5 + cyc * 6, { color: '#A8D4F5', w: 1.1, a: (1 - cyc) * 0.28 * alpha });
  }

  // Subtle wet autumn leaves resting near the curb & puddle edge (warm nostalgic accent)
  const leaves = [
    [435, yCurb + 24, 0.35, '#9E5A32'], [462, yCurb + 31, -0.45, '#B8723C'],
    [1190, yCurb + 22, 0.22, '#8F502E'], [1235, yCurb + 36, -0.62, '#A86636'],
  ];
  for (const [lx0, ly, rot, col] of leaves) {
    const lx = lx0 + ox;
    if (lx < -40 || lx > fr.W + 40) continue;
    fr.ellipse(lx, ly, 6.5, 2.6, { fill: col, rot, a: 0.62 * alpha });
    fr.ellipse(lx - 1, ly - 0.6, 3.2, 1.0, { fill: '#FCE0A2', rot, a: 0.32 * alpha });
  }
}

// Diagonal volumetric wind-blown rain-mist curtains (Makoto Shinkai signature depth)
export function drawDriftingRainSheets(fr, t, alpha = 0.24) {
  const x = fr.x;
  x.save();
  x.globalCompositeOperation = 'screen';
  for (let i = 0; i < 4; i++) {
    const cyc = (t * (0.14 + i * 0.03) + i * 0.27) % 1;
    const cx = lerp(-360, fr.W + 360, cyc);
    const g = x.createLinearGradient(cx - 180, 0, cx + 180, fr.H * 0.85);
    g.addColorStop(0, 'rgba(130, 178, 224, 0)');
    g.addColorStop(0.5, rgba(i % 2 === 0 ? '#9EC8EC' : '#F6D496', alpha * 0.34));
    g.addColorStop(1, 'rgba(130, 178, 224, 0)');
    x.fillStyle = g;
    x.beginPath();
    x.moveTo(cx - 120, 0);
    x.lineTo(cx + 220, 0);
    x.lineTo(cx - 40, fr.H * 0.88);
    x.lineTo(cx - 380, fr.H * 0.88);
    x.closePath();
    x.fill();
  }
  x.restore();
}

// Fine luminous rain-bounce micro-spray shimmering along the wet curb & asphalt
export function drawRoadsideRainSpray(fr, yCurb, t, { alpha = 0.72, warmX = 480 } = {}) {
  const x = fr.x;
  x.save();
  x.globalCompositeOperation = 'lighter';
  // Soft continuous low-lying spray mist hugging the wet pavement line
  const mg = x.createLinearGradient(0, yCurb - 34, 0, yCurb + 26);
  mg.addColorStop(0, 'rgba(180, 216, 245, 0)');
  mg.addColorStop(0.55, rgba('#B8D8F4', 0.11 * alpha));
  mg.addColorStop(1, 'rgba(180, 216, 245, 0)');
  x.fillStyle = mg;
  x.fillRect(0, yCurb - 34, fr.W, 60);

  // 36 flickering micro bounce-crowns popping off the wet asphalt
  const spraySpan = Math.max(1, fr.W - 80);
  for (let i = 0; i < 36; i++) {
    const cyc = (t * (2.8 + (i % 5) * 0.45) + i * 0.173) % 1;
    if (cyc > 0.38) continue;
    const p = cyc / 0.38;
    const px = 40 + wrap(i * 197 + Math.floor(t * 2) * 53, spraySpan);
    const py = yCurb - 6 + ((i * 29) % 58);
    const nearWarm = Math.abs(px - warmX) < 320;
    const col = nearWarm ? '#FFEAB8' : '#C8E8FF';
    const h = Math.sin(p * Math.PI) * (7 + (i % 3) * 3.5);
    const spread = 3.5 + p * 5.5;
    x.strokeStyle = rgba(col, (1 - p) * 0.58 * alpha);
    x.lineWidth = 1.15;
    x.beginPath();
    x.moveTo(px - spread, py - h);
    x.lineTo(px, py);
    x.lineTo(px + spread, py - h);
    x.stroke();
  }
  // Soft foreground wet-tarmac raindrop ripple echoes near lower frame
  const rippleSpan = Math.max(1, fr.W - 360);
  const ripplePad = fr.W > 360 ? 180 : 0;
  for (let ri = 0; ri < 6; ri++) {
    const cyc = (t * (1.15 + (ri % 3) * 0.25) + ri * 0.31) % 1;
    const rx = ripplePad + wrap(ri * 293, rippleSpan);
    const ry = yCurb + 135 + ((ri * 47) % 120);
    const rad = 12 + cyc * 64;
    x.strokeStyle = rgba(Math.abs(rx - warmX) < 360 ? '#FCE4A6' : '#A4DCFA', (1 - cyc) * 0.22 * alpha);
    x.lineWidth = 1.25 - cyc * 0.6;
    x.beginPath();
    x.ellipse(rx, ry, rad, rad * 0.20, 0, 0, Math.PI * 2);
    x.stroke();
  }
  x.restore();
}

// Optical lens "soap-bubble" bokeh rings (bright rim + translucent core; aspect-ratio adaptive)
export function drawOpticalBokehHighlights(fr, t, alpha = 0.42) {
  const x = fr.x;
  const orbs = [
    [135 / 1920, 195 / 1080, 28, '#FBD47C', 0.10], [310 / 1920, 415 / 1080, 22, '#7BC8F2', 0.40],
    [1640 / 1920, 215 / 1080, 32, '#FBD47C', 0.70], [1785 / 1920, 455 / 1080, 24, '#8BD3F7', 0.20],
    [1280 / 1920, 155 / 1080, 18, '#FFE3A8', 0.55], [640 / 1920, 170 / 1080, 20, '#7BC8F2', 0.85],
    [1460 / 1920, 445 / 1080, 19, '#FFAE70', 0.33], [220 / 1920, 470 / 1080, 17, '#FCE4A6', 0.62],
  ];
  x.save();
  x.globalCompositeOperation = 'lighter';
  for (const [rx, ry, r, col, ph] of orbs) {
    const pulse = 0.78 + 0.22 * Math.sin(t * 1.5 + ph * 6.28);
    const dx = fr.W * rx + Math.sin(t * 0.35 + ph * 4) * 10;
    const dy = fr.H * ry + Math.cos(t * 0.30 + ph * 5) * 7;
    const g = x.createRadialGradient(dx, dy, r * 0.15, dx, dy, r);
    g.addColorStop(0, rgba(col, 0.025 * alpha * pulse));
    g.addColorStop(0.76, rgba(col, 0.055 * alpha * pulse));
    g.addColorStop(0.93, rgba(col, 0.24 * alpha * pulse));
    g.addColorStop(1, rgba(col, 0));
    x.fillStyle = g;
    x.beginPath();
    x.arc(dx, dy, r, 0, Math.PI * 2);
    x.fill();
  }
  x.restore();
}

// Floating luminous resonance dust motes for Huygens climax shots (11 & 17)
export function drawResonanceDustMotes(fr, cx, cy, t, { spreadX = 460, spreadY = 240, alpha = 0.75 } = {}) {
  for (let i = 0; i < 24; i++) {
    const h1 = ((i * 73 + 19) % 100) / 100;
    const h2 = ((i * 41 + 37) % 100) / 100;
    const mx = cx + (h1 - 0.5) * 2 * spreadX + Math.sin(t * (0.6 + h2 * 0.6) + i) * 26;
    const my = cy + (h2 - 0.5) * 2 * spreadY - ((t * (10 + h1 * 14) + i * 23) % 90) + 45;
    const tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * (1.8 + h1 * 2.4) + i * 1.7));
    const col = i % 2 === 0 ? '#FCE4A6' : '#9AD9FA';
    fr.circle(mx, my, 1.4 + (i % 3) * 0.9, { fill: col, a: tw * 0.58 * alpha });
  }
}

export function drawVolumetricLampCone(fr, lx, topY, groundY, scale = 1, t = 0, {
  tint = '#FBD47C', halation = '#FF8A50', intensity = 1,
} = {}) {
  const x = fr.x;
  const s = scale;
  const bulbX = lx + 56 * s;
  const bulbY = topY + 4 * s;
  const flicker = 0.94 + 0.06 * Math.sin(t * 4.3 + lx * 0.01);

  x.save();
  x.globalCompositeOperation = 'lighter';

  // Warm halation bloom around lamp head (35mm cinema glow)
  const haloR = 165 * s;
  const hg = x.createRadialGradient(bulbX, bulbY, 6 * s, bulbX, bulbY, haloR);
  hg.addColorStop(0, rgba('#FFF7DF', 0.42 * intensity * flicker));
  hg.addColorStop(0.26, rgba(tint, 0.24 * intensity * flicker));
  hg.addColorStop(0.58, rgba(halation, 0.09 * intensity * flicker));
  hg.addColorStop(1, rgba(halation, 0));
  x.fillStyle = hg;
  x.beginPath();
  x.arc(bulbX, bulbY, haloR, 0, Math.PI * 2);
  x.fill();

  // Anamorphic subtle horizontal lens streak at lamp filament
  const sg = x.createLinearGradient(bulbX - 150 * s, bulbY, bulbX + 150 * s, bulbY);
  sg.addColorStop(0, rgba(tint, 0));
  sg.addColorStop(0.5, rgba('#FFF3CC', 0.22 * intensity * flicker));
  sg.addColorStop(1, rgba(tint, 0));
  x.fillStyle = sg;
  x.fillRect(bulbX - 150 * s, bulbY - 2.2 * s, 300 * s, 4.4 * s);

  // Volumetric Tyndall rain-mist light cone descending onto wet pavement
  const coneBotY = groundY + 42 * s;
  const coneWTop = 26 * s;
  const coneWBot = 248 * s;
  const cg = x.createLinearGradient(bulbX, bulbY, bulbX, coneBotY);
  cg.addColorStop(0, rgba(tint, 0.04 * intensity * flicker));
  cg.addColorStop(0.08, rgba(tint, 0.22 * intensity * flicker));
  cg.addColorStop(0.48, rgba(tint, 0.085 * intensity * flicker));
  cg.addColorStop(0.85, rgba(tint, 0.03 * intensity * flicker));
  cg.addColorStop(1, rgba(tint, 0));
  x.fillStyle = cg;
  x.beginPath();
  x.moveTo(bulbX - coneWTop * 0.5, bulbY);
  x.lineTo(bulbX + coneWTop * 0.5, bulbY);
  x.lineTo(bulbX + coneWBot * 0.62, coneBotY);
  x.lineTo(bulbX - coneWBot * 0.52, coneBotY);
  x.closePath();
  x.fill();

  // Illuminated rain streaks catching light inside the volumetric cone
  x.strokeStyle = rgba('#FFF4D4', 0.26 * intensity);
  x.lineWidth = 1.25 * s;
  for (let i = 0; i < 16; i++) {
    const cyc = (t * (1.8 + (i % 4) * 0.35) + i * 0.19) % 1;
    const ry = lerp(bulbY + 12 * s, coneBotY - 20 * s, cyc);
    const spread = lerp(coneWTop * 0.4, coneWBot * 0.44, cyc);
    const rx = bulbX + Math.sin(i * 4.7) * spread;
    const len = (18 + (i % 3) * 10) * s;
    x.globalAlpha = Math.sin(cyc * Math.PI) * 0.45 * intensity;
    x.beginPath();
    x.moveTo(rx, ry);
    x.lineTo(rx - 4.5 * s, ry + len);
    x.stroke();
  }
  x.restore();
}

export function drawGroundMist(fr, yCenter, t, { warmX = 480, coolX = 1480, alpha = 0.26 } = {}) {
  const x = fr.x;
  const drift = Math.sin(t * 0.45) * 45;
  x.save();
  x.globalCompositeOperation = 'screen';

  const wMist = x.createRadialGradient(warmX + drift, yCenter, 30, warmX + drift, yCenter, 560);
  wMist.addColorStop(0, rgba('#F6C97D', alpha * 0.55));
  wMist.addColorStop(0.55, rgba('#8E6A48', alpha * 0.22));
  wMist.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = wMist;
  x.fillRect(0, yCenter - 180, fr.W, 320);

  const cMist = x.createRadialGradient(coolX - drift, yCenter + 10, 30, coolX - drift, yCenter + 10, 620);
  cMist.addColorStop(0, rgba('#7BC8F2', alpha * 0.5));
  cMist.addColorStop(0.55, rgba('#335A82', alpha * 0.22));
  cMist.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = cMist;
  x.fillRect(0, yCenter - 180, fr.W, 320);
  x.restore();
}

export function drawLensRaindrops(fr, t, alpha = 0.65, drops = DEFAULT_LENS_DROPS) {
  const x = fr.x;
  x.save();
  for (const d of drops) {
    const baseX = d.rx !== undefined ? d.rx * fr.W : d.x;
    const baseY = d.ry !== undefined ? d.ry * fr.H : d.y;
    const y = ((baseY + t * d.speed) % (fr.H + 80)) - 40;
    const wobble = Math.sin(t * 0.9 + d.ph * 8) * 3;
    const dx = baseX + wobble;
    // Soft out-of-focus water body
    const g = x.createRadialGradient(dx - d.r * 0.28, y - d.r * 0.28, d.r * 0.1, dx, y, d.r);
    g.addColorStop(0, rgba('#FFFFFF', 0.24 * alpha));
    g.addColorStop(0.55, rgba('#BCE2FA', 0.10 * alpha));
    g.addColorStop(0.88, rgba('#FBD47C', 0.14 * alpha));
    g.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = g;
    x.beginPath();
    x.ellipse(dx, y, d.r * 0.88, d.r * 1.15, 0, 0, Math.PI * 2);
    x.fill();

    // Specular crescent & delicate wet trail
    x.strokeStyle = rgba('#EBF7FF', 0.22 * alpha);
    x.lineWidth = 1.4;
    x.beginPath();
    x.arc(dx, y, d.r * 0.84, 0.35, 1.35);
    x.stroke();

    x.strokeStyle = rgba('#D5ECFF', 0.08 * alpha);
    x.lineWidth = d.r * 0.32;
    x.lineCap = 'round';
    x.beginPath();
    x.moveTo(dx, y - d.r * 1.1);
    x.lineTo(dx, y - d.r * 3.6);
    x.stroke();
  }
  x.restore();
}

/**
 * Cinema-grade post-processing pass: optical bokeh, lens raindrops, optional
 * backlit luminous rain streaks, mood color grading (driven by caller-supplied
 * coldAmount / warmAmount in 0..1, neutral by default), vignette & 35mm grain.
 */
export function applyCinemaPostGrade(fr, t, {
  assets = null,
  paperAlpha = 0.20, vignetteAlpha = 0.46, bottomScrim = true,
  grainAlpha = 0.055, lensDrops = 0, opticalBokeh = 0.42,
  coldAmount = 0, warmAmount = 0, backlitRain = true,
} = {}) {
  if (opticalBokeh > 0.01) drawOpticalBokehHighlights(fr, t, opticalBokeh);
  if (lensDrops > 0.01) drawLensRaindrops(fr, t, lensDrops);

  const x = fr.x;
  const cold = Math.max(0, Math.min(1, coldAmount));
  const warm = Math.max(0, Math.min(1, warmAmount));

  // Backlit luminous rain streaks catching streetlamp & umbrella halos
  if (backlitRain) {
    x.save();
    x.globalCompositeOperation = 'lighter';
    const streakCol = warm > 0.35 ? '#FFE6A8' : (cold > 0.35 ? '#A6DCFF' : '#DCEEFF');
    const streakA = lerp(0.18, 0.28, Math.max(cold, warm));
    for (let ri = 0; ri < 26; ri++) {
      const seed = (ri * 197.3) % 1;
      const spd = 1.65 + (ri % 5) * 0.28;
      const cyc = (t * spd + seed) % 1;
      const rx = ((ri * 131 + t * 24) % (fr.W + 160)) - 80;
      const ry = -60 + cyc * (fr.H + 140);
      const len = 36 + (ri % 4) * 18;
      const slant = -len * 0.16;
      const env = Math.sin(cyc * Math.PI);
      x.strokeStyle = rgba(streakCol, streakA * env * (0.55 + 0.45 * ((ri % 3) / 2)));
      x.lineWidth = (ri % 4 === 0) ? 1.8 : 1.15;
      x.beginPath();
      x.moveTo(rx, ry);
      x.lineTo(rx + slant, ry + len);
      x.stroke();
    }
    x.restore();
  }

  // Mood-driven color grading pass (supports smooth simultaneous cold/warm cross-fades)
  const neutralWeight = Math.max(0, 1 - Math.max(cold, warm));
  x.save();
  x.globalCompositeOperation = 'soft-light';
  if (neutralWeight > 0.01) {
    const grade = x.createLinearGradient(0, 0, fr.W, fr.H);
    grade.addColorStop(0, rgba('#FBD47C', 0.085 * neutralWeight));
    grade.addColorStop(0.5, rgba('#1E3858', 0.045 * neutralWeight));
    grade.addColorStop(1, rgba('#4894CE', 0.09 * neutralWeight));
    x.fillStyle = grade;
    x.fillRect(0, 0, fr.W, fr.H);
  }
  if (cold > 0.01) {
    const cGrade = x.createLinearGradient(0, 0, fr.W, fr.H);
    cGrade.addColorStop(0, rgba('#4A86C8', (0.14 * cold + 0.04) * cold));
    cGrade.addColorStop(0.5, rgba('#152E52', (0.22 * cold + 0.04) * cold));
    cGrade.addColorStop(1, rgba('#2A6EA6', (0.20 * cold + 0.06) * cold));
    x.fillStyle = cGrade;
    x.fillRect(0, 0, fr.W, fr.H);
  }
  if (warm > 0.01) {
    const wGrade = x.createLinearGradient(0, 0, fr.W, fr.H);
    wGrade.addColorStop(0, rgba('#FFCE70', (0.22 * warm + 0.06) * warm));
    wGrade.addColorStop(0.52, rgba('#F6B856', (0.12 * warm + 0.03) * warm));
    wGrade.addColorStop(1, rgba('#5A8EC4', 0.07 * warm));
    x.fillStyle = wGrade;
    x.fillRect(0, 0, fr.W, fr.H);
  }
  x.restore();

  // Subtle cool shadow compression vs. warm golden atmospheric bloom
  if (cold > 0.01) {
    x.save();
    x.fillStyle = rgba('#0B1E3B', 0.14 * cold);
    x.fillRect(0, 0, fr.W, fr.H);
    x.restore();
  }
  if (warm > 0.01) {
    drawSoftEllipseGlow(x, fr.W * 0.50, fr.H * 0.48, fr.W * (780 / 1920), fr.H * (420 / 1080), '#FBD47C', 0.11 * warm, { midStop: 0.45 });
  }

  applyRainCinemaFinish(fr, assets || getDefaultRainAssets(fr.W, fr.H), { paperAlpha, vignetteAlpha, bottomScrim });

  // 35mm animated film grain overlay (24fps cadence)
  const fIdx = Math.floor(t * 24);
  const ox = (fIdx * 73) % 256;
  const oy = (fIdx * 139) % 256;
  x.save();
  x.globalCompositeOperation = 'overlay';
  x.globalAlpha = grainAlpha;
  x.translate(ox, oy);
  x.fillStyle = getFilmGrainPattern(x);
  x.fillRect(-ox, -oy, fr.W + 256, fr.H + 256);
  x.restore();
}


export function drawRippledWetAsphalt(fr, yTop, yBot, t, {
  warmX = 320, coolX = 1480, redX = null, alpha = 1,
} = {}) {
  const x = fr.x;
  x.save();
  x.globalCompositeOperation = 'lighter';

  // Broken horizontal shimmer bands mimicking wet asphalt micro-ripples
  const cols = [
    { cx: warmX, col: '#FBD47C', w: 180, a: 0.14 * alpha },
    { cx: coolX, col: '#7BC8F2', w: 200, a: 0.13 * alpha },
  ];
  if (redX !== null) cols.push({ cx: redX, col: '#FF5A64', w: 170, a: 0.16 * alpha });

  for (const c of cols) {
    for (let i = 0; i < 18; i++) {
      const f = i / 17;
      const y = lerp(yTop + 8, yBot - 14, Math.pow(f, 1.35));
      const wave = Math.sin(t * 3.1 + i * 1.45 + c.cx * 0.01) * (10 + f * 24);
      const sw = c.w * (0.45 + f * 0.95) * (0.75 + 0.25 * Math.sin(t * 2.2 + i * 2.1));
      const sh = 2.4 + f * 4.5;
      x.fillStyle = rgba(c.col, c.a * (1 - f * 0.55));
      x.fillRect(c.cx - sw / 2 + wave, y, sw, sh);
    }
  }

  // Micro specular glints across wet road
  for (const g of getWetGlints(fr.W, fr.H)) {
    if (g.y < yTop || g.y > yBot) continue;
    const pulse = 0.5 + 0.5 * Math.sin(t * g.sp + g.ph);
    x.fillStyle = rgba(g.warm ? '#FFE7A8' : '#BCE8FF', 0.075 * pulse * alpha);
    x.fillRect(g.x - g.w / 2, g.y, g.w, g.h);
  }
  x.restore();

  // Active puddle raindrop rings on pavement
  const puddleSpan = Math.max(1, fr.W - 280);
  const puddlePad = fr.W > 280 ? 140 : 0;
  for (let i = 0; i < 9; i++) {
    const cyc = (t * (0.9 + (i % 3) * 0.28) + i * 0.27) % 1;
    const px = puddlePad + wrap(i * 217, puddleSpan);
    const py = lerp(yTop + 26, yBot - 35, ((i * 37) % 10) / 10);
    const rx = 8 + cyc * 46;
    const ry = rx * 0.22;
    fr.ellipse(px, py, rx, ry, {
      color: i % 2 === 0 ? '#FBE3A6' : '#A9DDF7',
      w: 1.5 - cyc * 0.7,
      a: (1 - cyc) * 0.34 * alpha,
    });
  }
}

export function drawUmbrellaRainSplashes(fr, radius, t, tint = '#E6F5FF') {
  // Micro impact crowns bouncing along umbrella canopy top + rim drips
  for (let i = 0; i < 6; i++) {
    const cyc = (t * (2.6 + (i % 3) * 0.6) + i * 0.31) % 1;
    const frac = -0.78 + (i / 5) * 1.56;
    const sx = frac * radius;
    const sy = -74 + frac * frac * 54;
    if (cyc < 0.45) {
      const p = cyc / 0.45;
      const h = Math.sin(p * Math.PI) * 14;
      fr.line(sx, sy, sx - 6 * p, sy - h, { color: tint, w: 1.4, a: (1 - p) * 0.72 });
      fr.line(sx, sy, sx + 6 * p, sy - h, { color: tint, w: 1.4, a: (1 - p) * 0.72 });
      fr.circle(sx, sy - h * 0.85, 1.8, { fill: '#FFFFFF', a: (1 - p) * 0.8 });
    }
  }
  // Glistening raindrop beads clinging to & dripping off scalloped umbrella tips
  for (const frac of [-0.96, -0.44, 0.44, 0.96]) {
    const ph = (frac + 1) * 0.37;
    const cyc = (t * 1.42 + ph) % 1;
    const dx = frac * radius;
    const isOuter = Math.abs(frac) > 0.8;
    // Swelling bead hanging right at the tip before detaching
    const hangR = cyc < 0.28 ? (1.2 + (cyc / 0.28) * 1.6) : 0;
    if (hangR > 0) {
      fr.circle(dx, 5, hangR, { fill: '#FFFFFF', a: 0.78 });
    }
    if (isOuter || cyc >= 0.28) {
      const f = isOuter ? cyc : (cyc - 0.28) / 0.72;
      const dy = 5 + f * f * (isOuter ? 52 : 38);
      fr.line(dx, dy - 8, dx, dy, { color: tint, w: 1.4, a: (1 - f) * 0.72 });
      fr.circle(dx, dy, 1.7, { fill: '#FFFFFF', a: (1 - f) * 0.80 });
    }
  }
}

export function drawShelterRoofSplashes(fr, sx, roofY, width, t) {
  for (let i = 0; i < 9; i++) {
    const cyc = (t * (2.5 + (i % 3) * 0.55) + i * 0.23) % 1;
    const px = sx - width * 0.48 + (i / 8) * width * 0.96;
    if (cyc < 0.42) {
      const p = cyc / 0.42;
      const h = Math.sin(p * Math.PI) * 13;
      fr.line(px, roofY, px - 5 * p, roofY - h, { color: '#FFF0C6', w: 1.3, a: (1 - p) * 0.65 });
      fr.line(px, roofY, px + 5 * p, roofY - h, { color: '#FFF0C6', w: 1.3, a: (1 - p) * 0.65 });
    }
    // Hanging edge drip
    const dripCyc = (t * 1.2 + i * 0.37) % 1;
    fr.ellipse(px, roofY + 14 + dripCyc * dripCyc * 62, 1.4, 3.6, {
      fill: '#FCE5AC', a: (1 - dripCyc) * 0.48,
    });
  }
}

