/**
 * video-style-kit — styles/anime-rain-cinema/rain-night-city.js
 * High-craft Shinkai / gouache anime rainy-night city street environment kit (100% verbatim fidelity from seg1 v3).
 * Includes:
 * - Dual-layer parallax skyline with twinkling apartment windows, glowing neon signs & blinking aviation mast
 * - Wet asphalt road with vertical neon reflections, horizontal water ripples, puddle rings & splash droplets
 * - Dynamic sweeping car headlight beam + glowing red taillight trails
 * - Volumetric street lamp with glowing bulb, anamorphic flare & illuminated rain streaks inside the light cone
 * - Rain-streaked glass bus shelter with glowing timetable lightbox & pulsing delay indicator
 * - Out-of-focus large-aperture foreground blurred umbrella pedestrians
 * - 3-depth diagonal rain layers, foreground bokeh & procedural gouache paper grain finish
 */
import { mulberry32, lerp, wrap, getCachedPattern } from '../../core/math.js';
import { rgba } from '../../core/canvas-dsl.js';

/**
 * Create deterministic particle, skyline, puddle & gouache grain pools for the rainy night city.
 * Designed for 1920x1080 reference coordinate space (scales cleanly with ctx.scale).
 */
export function createRainNightAssets({ width = 1920, height = 1080, seedOffset = 0 } = {}) {
  const W = width;
  const H = height;

  const rainFar = (() => {
    const r = mulberry32(1101 + seedOffset);
    return Array.from({ length: 145 }, () => ({
      x: r() * W, y: r() * H, len: 14 + r() * 18, sp: 480 + r() * 220,
    }));
  })();

  const rainMid = (() => {
    const r = mulberry32(2203 + seedOffset);
    return Array.from({ length: 100 }, () => ({
      x: r() * W, y: r() * H, len: 26 + r() * 34, sp: 780 + r() * 340,
    }));
  })();

  const rainFg = (() => {
    const r = mulberry32(3307 + seedOffset);
    return Array.from({ length: 30 }, () => ({
      x: r() * W, y: r() * H, len: 54 + r() * 62, sp: 1180 + r() * 420,
    }));
  })();

  const bokehBg = (() => {
    const r = mulberry32(4409 + seedOffset);
    return Array.from({ length: 44 }, () => ({
      x: r() * W, y: 60 + r() * 540, rad: 10 + r() * 44,
      col: r() > 0.34 ? '#FBD47C' : (r() > 0.45 ? '#7BC8F2' : '#F28A78'),
      a: 0.045 + r() * 0.11, ph: r() * 6.28,
    }));
  })();

  const bokehFg = (() => {
    const r = mulberry32(5501 + seedOffset);
    return Array.from({ length: 14 }, () => ({
      x: r() * W, y: 70 + r() * 780, rad: 42 + r() * 78,
      col: r() > 0.35 ? '#FFE08A' : '#85C9F0',
      a: 0.045 + r() * 0.065, ph: r() * 6.28, sp: 16 + r() * 22,
    }));
  })();

  const skyline = (() => {
    const r = mulberry32(8848 + seedOffset);
    const far = [
      [0, 190, 190], [180, 140, 220], [390, 205, 180], [560, 105, 240],
      [790, 180, 200], [980, 125, 250], [1220, 190, 195], [1405, 110, 255], [1650, 160, 310],
    ];
    const mid = [
      [-20, 250, 185, true], [155, 200, 200, false], [345, 280, 165, true], [500, 170, 215, false],
      [705, 240, 180, true], [875, 190, 225, false], [1090, 260, 175, true], [1255, 160, 235, false],
      [1480, 230, 195, true], [1665, 190, 285, false],
    ];
    const wins = [];
    for (const [bx, by, bw] of mid) {
      const cols = Math.floor((bw - 24) / 22);
      const rows = Math.floor((585 - by) / 26);
      for (let c = 0; c < cols; c++) {
        for (let rw = 0; rw < rows; rw++) {
          if (r() < 0.42) {
            wins.push({
              x: bx + 14 + c * 22, y: by + 16 + rw * 26,
              warm: r() > 0.24, ph: r() * 6.28, bright: 0.25 + r() * 0.35,
            });
          }
        }
      }
    }
    const glassDrops = Array.from({ length: 38 }, () => ({
      x: -215 + r() * 430, y: -355 + r() * 320, len: 10 + r() * 28, sp: 18 + r() * 34, sz: 1.5 + r() * 2.2,
    }));
    const splashes = Array.from({ length: 28 }, () => ({
      x: r() * W, y: 685 + r() * 220, ph: r(), sp: 1.1 + r() * 0.9,
    }));
    return { far, mid, wins, glassDrops, splashes };
  })();

  // Procedural gouache / watercolor paper grain tile (eliminates pure-vector plastic look)
  const paperTex = (() => {
    if (typeof document === 'undefined') return null;
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    const img = ctx.createImageData(256, 256);
    const r = mulberry32(9001 + seedOffset);
    for (let i = 0; i < img.data.length; i += 4) {
      const v = 128 + (r() - 0.5) * 44;
      img.data[i] = v;
      img.data[i + 1] = v - 2;
      img.data[i + 2] = v - 5;
      img.data[i + 3] = 16;
    }
    ctx.putImageData(img, 0, 0);
    return c;
  })();

  return { width: W, height: H, rainFar, rainMid, rainFg, bokehBg, bokehFg, skyline, paperTex };
}

/**
 * Draw the complete rainy-night city backdrop: sky, dual-layer parallax skyline, mist,
 * bokeh, wet asphalt road with neon reflections, sweeping car beams & puddle splashes.
 */
export function drawNightCity(fr, t, assets, { camX = 0, umbX = null, carSweep = -1 } = {}) {
  const W = fr.W;
  const H = fr.H;
  const x = fr.x;
  const { skyline, bokehBg } = assets;

  // 4-stop rainy night sky gradient
  const sky = x.createLinearGradient(0, 0, 0, 625);
  sky.addColorStop(0, '#090F1D');
  sky.addColorStop(0.38, '#16233A');
  sky.addColorStop(0.76, '#2A3D5A');
  sky.addColorStop(1, '#485A75');
  fr.rect(0, 0, W, 625, { fill: sky });

  // Far parallax skyline + blinking aviation mast
  fr.g({ at: [-camX * 0.15, 0] }, () => {
    for (const [bx, by, bw] of skyline.far) {
      fr.rect(bx, by, bw, 625 - by, { fill: '#152136', a: 0.80 });
    }
    fr.line(680, 105, 680, 44, { color: '#273854', w: 3 });
    const blink = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 3.2), 2);
    fr.circle(680, 42, 3.2, { fill: '#FF5E57', glow: 14, glowColor: '#FF4B42', glowA: 0.72 * blink });
  });

  // Mid parallax skyline + neon signs + twinkling windows
  fr.g({ at: [-camX * 0.35, 0] }, () => {
    for (const [bx, by, bw, hasSign] of skyline.mid) {
      const bg = x.createLinearGradient(bx, by, bx, 625);
      bg.addColorStop(0, '#101929');
      bg.addColorStop(0.7, '#1A273C');
      bg.addColorStop(1, '#24344D');
      fr.rect(bx, by, bw, 625 - by, { fill: bg });
      fr.rect(bx, by, bw, 2, { fill: '#526A8E', a: 0.40 });
      fr.rect(bx + 18, 566, bw - 36, 46, { r: 3, fill: '#F4C16B', a: 0.14 });
      if (hasSign) {
        const sc = bx % 2 === 0 ? '#F29A63' : '#72C2E8';
        fr.rect(bx + bw - 22, by + 64, 14, 58, { r: 3, fill: sc, a: 0.54, glow: 15, glowColor: sc, glowA: 0.28 });
      }
    }
    for (const w of skyline.wins) {
      const tw = 0.72 + 0.28 * Math.sin(t * 1.5 + w.ph);
      fr.rect(w.x, w.y, 10, 14, { r: 1, fill: w.warm ? '#FBD47E' : '#86C6EE', a: w.bright * tw });
    }
  });

  // Horizon rain mist
  const mist = x.createLinearGradient(0, 440, 0, 630);
  mist.addColorStop(0, 'rgba(68, 92, 126, 0)');
  mist.addColorStop(0.65, 'rgba(84, 108, 142, 0.28)');
  mist.addColorStop(1, 'rgba(104, 124, 152, 0.44)');
  fr.rect(0, 440, W, 190, { fill: mist });

  // Soft background bokeh rings
  for (const b of bokehBg) {
    const pulse = 0.76 + 0.24 * Math.sin(t * 1.4 + b.ph);
    const bx = b.x - camX * 0.25;
    fr.circle(bx, b.y, b.rad, { fill: b.col, a: b.a * pulse });
    fr.circle(bx, b.y, b.rad * 0.90, { color: b.col, w: 1.4, a: b.a * 0.75 * pulse });
  }

  // Wet asphalt road
  const road = x.createLinearGradient(0, 608, 0, H);
  road.addColorStop(0, '#222D40');
  road.addColorStop(0.26, '#151D2B');
  road.addColorStop(0.70, '#0D121C');
  road.addColorStop(1, '#080B12');
  fr.rect(0, 608, W, H - 608, { fill: road });

  // Vertical neon reflections + horizontal water ripple slices
  for (let i = 0; i < 18; i++) {
    const rx = (75 + i * 108 - camX * 0.45 + W * 2) % (W + 120) - 60;
    const col = i % 3 === 0 ? '#F9CE73' : (i % 3 === 1 ? '#78BFE8' : '#EE8D6E');
    const rg = x.createLinearGradient(rx, 676, rx, 980);
    rg.addColorStop(0, rgba(col, 0.21));
    rg.addColorStop(0.45, rgba(col, 0.08));
    rg.addColorStop(1, rgba(col, 0));
    fr.rect(rx - 12, 676, 24, 300, { fill: rg });
    for (let s = 0; s < 5; s++) {
      const sy = 695 + s * 38;
      const sw = 18 + Math.sin(t * 2.2 + i + s) * 10;
      fr.rect(rx - sw / 2, sy, sw, 2.5, { r: 1, fill: col, a: 0.15 * (1 - s * 0.16) });
    }
  }

  // Sweeping passing-car headlight beam + twin red taillight trails
  if (carSweep >= 0 && carSweep <= 1) {
    const cxPos = lerp(W + 320, -480, carSweep);
    const beam = x.createLinearGradient(cxPos - 420, 740, cxPos + 120, 740);
    beam.addColorStop(0, 'rgba(255, 232, 168, 0)');
    beam.addColorStop(0.55, 'rgba(255, 224, 145, 0.16)');
    beam.addColorStop(1, 'rgba(255, 245, 200, 0.32)');
    fr.path(`M ${cxPos},715 L ${cxPos - 440},685 L ${cxPos - 440},865 L ${cxPos},790 Z`, { fill: beam });

    const tailG = x.createLinearGradient(cxPos + 40, 730, cxPos + 340, 730);
    tailG.addColorStop(0, 'rgba(255, 68, 72, 0.65)');
    tailG.addColorStop(1, 'rgba(255, 68, 72, 0)');
    fr.rect(cxPos + 40, 718, 290, 6, { r: 3, fill: tailG });
    fr.rect(cxPos + 55, 734, 240, 4, { r: 2, fill: tailG });
    fr.ellipse(cxPos + 110, 775, 120, 26, { fill: '#FF464E', a: 0.14 });
  }

  // Optional warm umbrella pool reflection on wet road
  if (umbX !== null) {
    const ug = x.createRadialGradient(umbX, 790, 16, umbX, 820, 205);
    ug.addColorStop(0, 'rgba(252, 210, 102, 0.30)');
    ug.addColorStop(0.55, 'rgba(242, 184, 72, 0.11)');
    ug.addColorStop(1, 'rgba(242, 184, 72, 0)');
    fr.ellipse(umbX, 815, 205, 76, { fill: ug });
  }

  // Curb bevel + top specular highlight + shadow
  fr.rect(0, 666, W, 11, { fill: '#3A4A62' });
  fr.rect(0, 666, W, 2.2, { fill: '#8BA6C8', a: 0.55 });
  fr.rect(0, 677, W, 4, { fill: '#0A0E16' });

  // Raindrop puddle ripples + splash droplets
  for (const sp of skyline.splashes) {
    const cyc = (t * sp.sp + sp.ph) % 1;
    const sx = (sp.x - camX * 0.7 + W * 2) % W;
    fr.ellipse(sx, sp.y, 4 + cyc * 38, 1.5 + cyc * 9, { color: '#B4D6F2', w: 1.3, a: (1 - cyc) * 0.28 });
    if (cyc < 0.28) {
      const u = cyc / 0.28;
      fr.circle(sx - u * 8, sp.y - Math.sin(u * Math.PI) * 10, 1.6, { fill: '#DDF0FF', a: (1 - u) * 0.55 });
      fr.circle(sx + u * 7, sp.y - Math.sin(u * Math.PI) * 8, 1.4, { fill: '#DDF0FF', a: (1 - u) * 0.45 });
    }
  }
}

/**
 * Draw a warm cinema street lamp with volumetric light cone, illuminated rain streaks & wet-ground pool.
 */
export function drawStreetLamp(fr, lx, topY, groundY, s = 1, t = 0) {
  fr.rect(lx - 5.5 * s, topY, 11 * s, groundY - topY, { fill: '#111722' });
  fr.rect(lx + 1.5 * s, topY, 2.5 * s, groundY - topY, { fill: '#4A5E7A', a: 0.52 });
  fr.rect(lx - 13 * s, groundY - 26 * s, 26 * s, 26 * s, { r: 4, fill: '#161E2C' });
  fr.path(`M ${lx},${topY} Q ${lx + 24 * s},${topY - 28 * s} ${lx + 70 * s},${topY - 12 * s}`, { color: '#111722', w: 8 * s });

  const hx = lx + 70 * s;
  const hy = topY - 10 * s;
  fr.path(`M ${hx - 30 * s},${hy - 2 * s} Q ${hx},${hy - 22 * s} ${hx + 30 * s},${hy - 2 * s} Z`, { fill: '#1A2332' });
  fr.ellipse(hx, hy + 2 * s, 24 * s, 9 * s, { fill: '#FFF6CE', glow: 24, glowColor: '#FFD270', glowA: 0.88 });
  fr.ellipse(hx, hy + 2 * s, 125 * s, 3.5 * s, { fill: '#FFE7A3', a: 0.28 });

  const x = fr.x;
  const cone = x.createRadialGradient(hx, hy + 16 * s, 14 * s, hx, hy + 215 * s, 440 * s);
  cone.addColorStop(0, 'rgba(255, 234, 158, 0.52)');
  cone.addColorStop(0.38, 'rgba(248, 198, 98, 0.21)');
  cone.addColorStop(0.75, 'rgba(238, 174, 76, 0.06)');
  cone.addColorStop(1, 'rgba(238, 174, 76, 0)');
  fr.rect(hx - 440 * s, hy - 40 * s, 880 * s, 680 * s, { fill: cone });

  // Illuminated diagonal rain streaks inside the warm cone
  x.save();
  x.strokeStyle = rgba('#FFE8A6', 0.36);
  x.lineWidth = 1.4 * s;
  x.beginPath();
  for (let i = 0; i < 24; i++) {
    const u = ((t * 1.6 + i * 0.17) % 1);
    const rx = hx - 110 * s + ((i * 53) % 220) * s - u * 45 * s;
    const ry = hy + 20 * s + u * 310 * s;
    x.moveTo(rx, ry); x.lineTo(rx - 6 * s, ry + 26 * s);
  }
  x.stroke();
  x.restore();

  fr.ellipse(hx, groundY + 42 * s, 142 * s, 24 * s, { fill: '#FAD072', a: 0.32 });
  fr.ellipse(hx, groundY + 110 * s, 70 * s, 58 * s, { fill: '#F8C55E', a: 0.12 });
}

/**
 * Draw a rain-streaked glass bus shelter with glowing timetable lightbox, optional pulsing delay badge & bench.
 */
export function drawBusShelter(
  fr,
  sx,
  groundY,
  assets,
  { s = 1, t = 0, showDelay = false, headerText = '末班 22:30', delayText = '晚点 3 分钟' } = {}
) {
  const { skyline } = assets;
  fr.g({ at: [sx, groundY], s }, () => {
    fr.rect(-234, -372, 468, 358, { fill: '#8FB8DF', a: 0.13 });
    fr.line(-180, -372, -225, -14, { w: 36, color: '#FFFFFF', a: 0.055 });
    fr.line(-102, -372, -147, -14, { w: 14, color: '#FFFFFF', a: 0.055 });
    fr.line(95, -372, 50, -14, { w: 22, color: '#FFFFFF', a: 0.04 });

    for (const gd of skyline.glassDrops) {
      const gy = -355 + ((gd.y + 355 + t * gd.sp) % 330);
      fr.line(gd.x, gy - gd.len, gd.x, gy, { color: '#D8EEFF', w: 1.1, a: 0.25 });
      fr.circle(gd.x, gy, gd.sz, { fill: '#E8F6FF', a: 0.44 });
    }

    fr.rect(-254, -400, 508, 30, { r: 4, fill: '#161F2E' });
    fr.rect(-254, -400, 508, 4, { fill: '#597294', a: 0.62 });
    fr.rect(-234, -372, 15, 372, { fill: '#161F2E' });
    fr.rect(219, -372, 15, 372, { fill: '#161F2E' });
    fr.rect(-110, -370, 250, 6, { r: 3, fill: '#FFF0C2', glow: 16, glowColor: '#FFD67A', glowA: 0.52 });

    fr.rect(-210, -338, 134, 192, { r: 8, fill: '#FFE29B', a: 0.20, glow: 26, glowColor: '#FFCF6E', glowA: 0.44 });
    fr.rect(-204, -332, 122, 180, { r: 6, fill: '#F8E6B4', a: 0.94 });
    fr.rect(-194, -320, 102, 26, { r: 3, fill: '#1E2C40' });
    fr.text(headerText, -143, -307, { font: 'sans', size: 13.5, color: '#FFF0C8' });

    if (showDelay) {
      const pulse = 0.55 + 0.45 * Math.sin(t * 5.0);
      fr.rect(-194, -288, 102, 20, { r: 3, fill: '#C84B31', a: 0.22 + 0.55 * pulse });
      fr.text(delayText, -143, -278, { font: 'sans', size: 11.5, color: '#8F2715', a: 0.7 + 0.3 * pulse });
    }
    fr.line(-180, -250, -104, -250, { color: '#7D6A50', w: 2, a: 0.65 });
    for (let i = 0; i < 5; i++) {
      fr.circle(-176 + i * 17, -250, i === 2 ? 4 : 2.8, { fill: i === 2 ? '#CE4A37' : '#6A5842' });
    }
    for (let i = 0; i < 3; i++) {
      fr.rect(-188, -226 + i * 22, 88, 6, { r: 2, fill: '#8C785E', a: 0.52 });
    }

    fr.rect(-58, -94, 240, 15, { r: 3, fill: '#6E4F38' });
    fr.rect(-58, -94, 240, 3.5, { fill: '#A88060', a: 0.65 });
    fr.rect(-38, -79, 10, 79, { fill: '#161F2E' });
    fr.rect(152, -79, 10, 79, { fill: '#161F2E' });
  });
}

/**
 * Draw an out-of-focus foreground umbrella pedestrian silhouette for cinematic depth.
 */
export function drawFgPedestrian(fr, px, groundY, s, dir = -1) {
  for (const [sc, al] of [[1.06, 0.14], [1.0, 0.28]]) {
    fr.g({ at: [px, groundY], s: [s * dir * sc, s * sc], a: al }, () => {
      fr.path('M -42,-280 L 42,-280 L 58,0 L -52,0 Z', { fill: '#080C14' });
      fr.circle(0, -310, 26, { fill: '#080C14' });
      fr.path('M -150,-320 A 150 96 0 0 1 150,-320 Z', { fill: '#0B111E' });
      if (sc === 1.0) {
        fr.path('M -142,-322 A 145 92 0 0 1 142,-322', { color: '#78A8D8', w: 3.5, a: 0.45 });
      }
    });
  }
}

/**
 * Draw 3-depth diagonal rain streaks (far / mid / foreground).
 */
export function drawRainLayers(fr, t, assets, a = 1) {
  const W = fr.W;
  const H = fr.H;
  const x = fr.x;
  const { rainFar, rainMid, rainFg } = assets;

  x.save();
  x.strokeStyle = rgba('#B2CEE8', 0.16 * a);
  x.lineWidth = 1.0;
  x.beginPath();
  for (const d of rainFar) {
    const rx = ((d.x - t * d.sp * 0.14) % W + W) % W;
    const ry = ((d.y + t * d.sp) % H);
    x.moveTo(rx, ry); x.lineTo(rx - d.len * 0.14, ry + d.len);
  }
  x.stroke();

  x.strokeStyle = rgba('#DCEEFF', 0.28 * a);
  x.lineWidth = 1.6;
  x.beginPath();
  for (const d of rainMid) {
    const rx = ((d.x - t * d.sp * 0.17) % W + W) % W;
    const ry = ((d.y + t * d.sp) % H);
    x.moveTo(rx, ry); x.lineTo(rx - d.len * 0.17, ry + d.len);
  }
  x.stroke();

  x.strokeStyle = rgba('#EEF7FF', 0.18 * a);
  x.lineWidth = 2.4;
  x.beginPath();
  for (const d of rainFg) {
    const rx = ((d.x - t * d.sp * 0.20) % W + W) % W;
    const ry = ((d.y + t * d.sp) % H);
    x.moveTo(rx, ry); x.lineTo(rx - d.len * 0.20, ry + d.len);
  }
  x.stroke();
  x.restore();
}

/**
 * Draw drifting large-aperture foreground bokeh orbs.
 */
export function drawForegroundBokeh(fr, t, assets, a = 1) {
  const W = fr.W;
  for (const b of assets.bokehFg) {
    const bx = wrap(b.x - t * b.sp, W + 160) - 80;
    const by = b.y + Math.sin(t * 0.9 + b.ph) * 14;
    fr.circle(bx, by, b.rad, { fill: b.col, a: b.a * a });
  }
}

/**
 * Apply the gouache paper texture overlay, cinema vignette & optional bottom subtitle scrim.
 */
export function applyRainCinemaFinish(
  fr,
  assets,
  { paperAlpha = 0.22, vignetteAlpha = 0.46, bottomScrim = true } = {}
) {
  const W = fr.W;
  const H = fr.H;
  const x = fr.x;

  if (assets.paperTex && paperAlpha > 0) {
    x.save();
    x.globalAlpha = paperAlpha;
    const pat = getCachedPattern(x, assets.paperTex, 'repeat');
    if (pat) {
      x.fillStyle = pat;
      x.fillRect(0, 0, W, H);
    }
    x.restore();
  }

  if (vignetteAlpha > 0) {
    const innerR = Math.min(W, H) * 0.46;
    const outerR = Math.hypot(W, H) * 0.55;
    const vig = x.createRadialGradient(W / 2, H * 0.46, innerR, W / 2, H * 0.46, outerR);
    vig.addColorStop(0, 'rgba(10, 12, 18, 0)');
    vig.addColorStop(1, `rgba(6, 8, 14, ${vignetteAlpha})`);
    fr.rect(0, 0, W, H, { fill: vig });
  }

  if (bottomScrim) {
    const bot = x.createLinearGradient(0, H * 0.764, 0, H);
    bot.addColorStop(0, 'rgba(10, 13, 20, 0)');
    bot.addColorStop(0.55, 'rgba(10, 13, 20, 0.78)');
    bot.addColorStop(1, 'rgba(8, 10, 16, 0.94)');
    fr.rect(0, H * 0.764, W, H * 0.236, { fill: bot });
  }
}
