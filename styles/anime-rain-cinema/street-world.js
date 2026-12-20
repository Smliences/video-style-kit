/**
 * video-style-kit — styles/anime-rain-cinema/street-world.js
 * Rainy night urban street props: midground convenience store & traffic life,
 * foreground bokeh foliage/post framing, wet crosswalk stripes, animated
 * pedestrian traffic signal, and cold-night breath mist.
 * Note: street-world horizon geometry aligns with rain-night-city.js (1920x1080
 * reference canvas; for 9:16 vertical canvases, wrap in a scaled camera transform).
 */
import { lerp } from '../../core/math.js';
import { rgba, drawSoftEllipseGlow } from '../../core/canvas-dsl.js';
import {
  drawLivingCityWindows,
  drawNocturnalRainClouds,
  drawTactileStreetDetails,
} from './cinema-fx.js';

export function drawMidgroundStreetLife(fr, t, camX, {
  showWires = true,
  showNeon = true,
  carU = -1,       // 0..1 passing defocused tail-light streak
  carDir = 1,
} = {}) {
  const x = fr.x;

  drawNocturnalRainClouds(fr, t, camX, { alpha: 0.62 });
  drawLivingCityWindows(fr, t, camX, { alpha: 0.58 });
  drawTactileStreetDetails(fr, t, camX, { yCurb: 674, alpha: 0.78 });

  // Distant rooftop antennas, penthouse silhouettes & blinking red aviation warning beacons
  {
    const pxOff = -camX * 0.14;
    // Soft warm-cool city horizon mist hugging the roofline band
    const hg = x.createLinearGradient(0, 290, 0, 560);
    hg.addColorStop(0, 'rgba(30, 52, 84, 0)');
    hg.addColorStop(0.65, 'rgba(62, 92, 134, 0.14)');
    hg.addColorStop(1, 'rgba(130, 118, 108, 0.08)');
    x.fillStyle = hg;
    x.fillRect(0, 290, fr.W, 270);

    const beacons = [
      [290, 148, 0.2], [785, 174, 1.4], [1310, 132, 2.7], [1710, 162, 4.1],
    ];
    // Organic rooftop silhouettes (water tower, railings & utility boxes) breaking rectangular skylines
    const wtX = 560 + pxOff;
    fr.rect(wtX - 18, 224, 36, 26, { r: 3, fill: '#111B2C', a: 0.85 });
    fr.line(wtX - 12, 250, wtX - 15, 268, { color: '#111B2C', w: 2.2, a: 0.8 });
    fr.line(wtX + 12, 250, wtX + 15, 268, { color: '#111B2C', w: 2.2, a: 0.8 });
    fr.line(wtX - 18, 226, wtX + 18, 226, { color: '#39557A', w: 1.0, a: 0.32 });
    const railX = 1120 + pxOff;
    fr.line(railX, 248, railX + 96, 248, { color: '#192840', w: 1.4, a: 0.62 });
    for (let ri = 0; ri <= 4; ri++) {
      fr.line(railX + ri * 24, 248, railX + ri * 24, 262, { color: '#192840', w: 1.2, a: 0.58 });
    }

    for (const [bx0, by, ph] of beacons) {
      const bx = bx0 + pxOff;
      fr.line(bx, by + 46, bx, by, { color: '#21334E', w: 1.5, a: 0.62 });
      fr.line(bx - 7, by + 16, bx + 7, by + 16, { color: '#21334E', w: 1.1, a: 0.48 });
      const blink = 0.25 + 0.75 * Math.pow(0.5 + 0.5 * Math.sin(t * 2.8 + ph), 2);
      fr.circle(bx, by - 1, 2.6, { fill: '#FF525A', a: 0.85 * blink, glow: 11, glowColor: '#FF434E', glowA: 0.65 * blink });
    }
  }

  // Overhead rain-slick utility wires sagging gently across upper sky
  if (showWires) {
    const ox = -camX * 0.35;
    fr.path(`M ${-80 + ox},112 Q ${640 + ox},198 ${1460 + ox},136 T ${2120 + ox},168`, {
      color: '#0D1524', w: 2.2, a: 0.72,
    });
    fr.path(`M ${-80 + ox},142 Q ${660 + ox},232 ${1480 + ox},166 T ${2120 + ox},196`, {
      color: '#162338', w: 1.4, a: 0.58,
    });
    // Tiny glistening rain beads clinging to overhead cable + occasional detaching falling drops
    for (let i = 0; i < 7; i++) {
      const bx = 220 + i * 240 + ox;
      const by = 166 + Math.sin(i * 0.9) * 18;
      const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.4 + i * 1.7));
      fr.circle(bx, by, 2.2, { fill: '#D8EEFF', a: 0.42 * tw });
      if (i % 2 === 1) {
        const dp = (t * 0.65 + i * 0.31) % 1;
        if (dp < 0.45) {
          const f = dp / 0.45;
          const dy = by + f * f * 150;
          fr.line(bx, dy - 9, bx, dy, { color: '#D8EEFF', w: 1.1, a: (1 - f) * 0.36 });
        }
      }
    }
  }

  // Soft defocused vertical convenience-store / night street neon signage in midground
  if (showNeon) {
    const signs = [
      { bx: 545 - camX * 0.28, by: 360, w: 32, h: 112, col: '#F6B856', txt: '24H', a: 0.62 },
      { bx: 1455 - camX * 0.28, by: 332, w: 30, h: 98, col: '#69C6F0', txt: '深夜', a: 0.56 },
    ];
    for (const s of signs) {
      const pulse = 0.88 + 0.12 * Math.sin(t * 2.8 + s.bx * 0.01);
      // Soft bokeh aura around sign
      const sg = x.createRadialGradient(s.bx + s.w / 2, s.by + s.h / 2, 6, s.bx + s.w / 2, s.by + s.h / 2, 118);
      sg.addColorStop(0, rgba(s.col, 0.24 * s.a * pulse));
      sg.addColorStop(1, rgba(s.col, 0));
      fr.circle(s.bx + s.w / 2, s.by + s.h / 2, 118, { fill: sg });

      fr.rect(s.bx, s.by, s.w, s.h, {
        r: 5, fill: '#121C2E', stroke: s.col, w: 1.8, a: s.a * pulse,
      });
      fr.text(s.txt, s.bx + s.w / 2, s.by + s.h / 2, {
        font: 'mono', size: 12, color: s.col, a: 0.82 * s.a * pulse,
      });
      // Soft wet-asphalt reflection column directly beneath each neon sign
      drawSoftEllipseGlow(x, s.bx + s.w / 2, 748, 36, 95, s.col, 0.14 * s.a * pulse, { midStop: 0.42 });
      for (let ri = 0; ri < 4; ri++) {
        const ry = 696 + ri * 38;
        const wob = Math.sin(t * 3.4 + ri * 1.8 + s.bx * 0.02) * (6 + ri * 2.5);
        fr.ellipse(s.bx + s.w / 2 + wob, ry, 18 + ri * 4, 2.2, { fill: s.col, a: (0.18 - ri * 0.03) * s.a * pulse });
      }
    }

    // Grounded 1st-floor glowing storefronts (warm 24H konbini & cozy late-night cafe) spilling onto wet sidewalk
    const shops = [
      { sx: 468 - camX * 0.28, w: 148, col: '#FBD47C', core: '#FFF3D0', a: 0.52 },
      { sx: 1368 - camX * 0.28, w: 132, col: '#7AC8F0', core: '#D8F1FF', a: 0.44 },
    ];
    for (const sh of shops) {
      const sy = 598;
      // Frosted storefront window glow + awning + mullions
      drawSoftEllipseGlow(x, sh.sx + sh.w * 0.5, sy + 40, sh.w * 0.88, 52, sh.col, 0.16 * sh.a, { midStop: 0.45 });
      const winGrad = x.createLinearGradient(0, sy, 0, sy + 60);
      winGrad.addColorStop(0, rgba(sh.core, 0.28 * sh.a));
      winGrad.addColorStop(0.55, rgba(sh.col, 0.20 * sh.a));
      winGrad.addColorStop(1, rgba(sh.col, 0.06 * sh.a));
      fr.rect(sh.sx, sy, sh.w, 60, { r: 3, fill: winGrad });
      fr.rect(sh.sx + 8, sy + 12, sh.w - 16, 10, { r: 2, fill: sh.core, a: 0.22 * sh.a });
      // Subtle vertical glass panes & dark awning roof
      fr.line(sh.sx + sh.w * 0.34, sy + 6, sh.sx + sh.w * 0.34, sy + 58, { color: '#0E1726', w: 2.0, a: 0.55 });
      fr.line(sh.sx + sh.w * 0.68, sy + 6, sh.sx + sh.w * 0.68, sy + 58, { color: '#0E1726', w: 2.0, a: 0.55 });
      fr.path(`M ${sh.sx - 6},${sy} L ${sh.sx + sh.w + 6},${sy} L ${sh.sx + sh.w + 10},${sy + 11} L ${sh.sx - 10},${sy + 11} Z`, { fill: '#0E1625', a: 0.85 });
      fr.line(sh.sx - 8, sy + 11, sh.sx + sh.w + 8, sy + 11, { color: sh.core, w: 1.2, a: 0.35 * sh.a });
      // Soft wet-sidewalk spill directly underneath storefront
      drawSoftEllipseGlow(x, sh.sx + sh.w * 0.5, 688, sh.w * 0.66, 22, sh.col, 0.14 * sh.a, { midStop: 0.44 });
    }
  }

  // Low-lying wet-asphalt night mist hugging the curb horizon
  {
    const mg = x.createLinearGradient(0, 628, 0, 728);
    mg.addColorStop(0, 'rgba(130, 165, 206, 0)');
    mg.addColorStop(0.45, 'rgba(138, 174, 214, 0.09)');
    mg.addColorStop(1, 'rgba(130, 165, 206, 0)');
    x.fillStyle = mg;
    x.fillRect(0, 628, fr.W, 100);
  }

  // Defocused passing car crimson tail-light ribbon + wet-road smear
  if (carU >= 0 && carU <= 1) {
    const cx = carDir > 0 ? lerp(-260, fr.W + 260, carU) : lerp(fr.W + 260, -260, carU);
    const cy = 626;
    const env = Math.sin(carU * Math.PI);
    x.save();
    x.globalCompositeOperation = 'lighter';
    for (const dx of [-36, 36]) {
      const rg = x.createRadialGradient(cx + dx, cy, 4, cx + dx, cy, 115);
      rg.addColorStop(0, rgba('#FF505A', 0.52 * env));
      rg.addColorStop(0.4, rgba('#FF3040', 0.18 * env));
      rg.addColorStop(1, 'rgba(255, 48, 64, 0)');
      x.fillStyle = rg;
      x.beginPath();
      x.arc(cx + dx, cy, 115, 0, Math.PI * 2);
      x.fill();
    }
    // Motion-blurred tail-light streak
    const streak = x.createLinearGradient(cx - 260 * carDir, cy, cx + 40 * carDir, cy);
    streak.addColorStop(0, 'rgba(255, 64, 76, 0)');
    streak.addColorStop(0.8, rgba('#FF5E68', 0.32 * env));
    streak.addColorStop(1, 'rgba(255, 190, 190, 0)');
    x.fillStyle = streak;
    x.fillRect(Math.min(cx - 260 * carDir, cx + 40 * carDir), cy - 5, 300, 10);

    // Wet road reflection smear under passing car (true feathered ellipse)
    drawSoftEllipseGlow(x, cx, 755, 230, 46, '#FF434E', 0.26 * env);
    x.restore();
  }
}

export function drawForegroundFraming(fr, t, { leftBranch = true, rightPost = false, alpha = 0.72 } = {}) {
  const x = fr.x;
  const sway = Math.sin(t * 1.35) * 5;
  if (leftBranch) {
    x.save();
    x.globalAlpha = alpha * 0.78;
    // Soft out-of-focus corner canopy shadow
    const bg = x.createRadialGradient(48 + sway, 46, 18, 72 + sway, 68, 210);
    bg.addColorStop(0, 'rgba(5, 8, 15, 0.82)');
    bg.addColorStop(0.55, 'rgba(7, 11, 20, 0.38)');
    bg.addColorStop(1, 'rgba(7, 11, 20, 0)');
    x.fillStyle = bg;
    x.beginPath();
    x.arc(64 + sway, 58, 210, 0, Math.PI * 2);
    x.fill();
    // Delicate slender branch & soft organic leaf cluster
    fr.path(`M -10,22 Q 72,72 ${168 + sway},96`, { color: '#060A13', w: 5.5, a: 0.72 });
    fr.path(`M 54,62 Q 96,102 ${134 + sway * 0.8},148`, { color: '#060A13', w: 3.5, a: 0.65 });
    const clusters = [
      [42, 46, 36, 12, 0.25], [96, 74, 34, 11, 0.42], [148, 92, 28, 9, 0.18],
      [112, 122, 26, 9, 0.78], [72, 98, 24, 8, 0.55], [176, 96, 22, 7, 0.08],
    ];
    for (const [lx, ly, rx, ry, rot] of clusters) {
      fr.ellipse(lx + sway * 0.7, ly + sway * 0.25, rx * 1.18, ry * 1.25, { fill: '#070B14', rot, a: 0.32 });
      fr.ellipse(lx + sway * 0.7, ly + sway * 0.25, rx, ry, { fill: '#060A12', rot, a: 0.68 });
    }
    // Tiny glistening raindrop beads clinging to out-of-focus foreground leaf tips
    for (const [dx, dy, ph] of [[116, 130, 0.2], [178, 103, 1.5], [76, 106, 2.8]]) {
      const tw = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.2 + ph));
      fr.circle(dx + sway * 0.7, dy + sway * 0.25, 2.2, { fill: '#D8EEFF', a: 0.48 * tw });
    }
    x.restore();
  }
  if (rightPost) {
    fr.rect(fr.W - 44, 0, 56, fr.H, { fill: '#060A12', a: alpha * 0.88 });
    fr.line(fr.W - 44, 0, fr.W - 44, fr.H, { color: '#7BC8F2', w: 2.2, a: 0.22 * alpha });
  }
}


export function drawBreathMist(fr, bx, by, t, { dir = 1, scale = 1, alpha = 0.42 } = {}) {
  const cyc = (t * 0.55) % 1;
  if (cyc > 0.72) return;
  const p = cyc / 0.72;
  const env = Math.sin(p * Math.PI);
  for (let i = 0; i < 3; i++) {
    const mx = bx + dir * (12 + p * 38 + i * 8) * scale;
    const my = by - (p * 26 + i * 4) * scale;
    const r = (7 + p * 16 + i * 3) * scale;
    fr.ellipse(mx, my, r * 1.25, r * 0.78, { fill: '#DCEEFF', a: env * alpha * (0.52 - i * 0.12) });
  }
}


export function drawWetCrosswalkStripes(fr, yTop, yBot, { centerX = 960, count = 7, alpha = 0.28, tint = '#DCE8F7' } = {}) {
  const x = fr.x;
  x.save();
  for (let i = 0; i < count; i++) {
    const u = (i - (count - 1) / 2);
    const topX = centerX + u * 175;
    const botX = centerX + u * 235;
    const tw = 74;
    const bw = 104;
    const g = x.createLinearGradient(0, yTop, 0, yBot);
    g.addColorStop(0, rgba(tint, alpha * 0.45));
    g.addColorStop(0.55, rgba(tint, alpha));
    g.addColorStop(1, rgba(tint, alpha * 0.22));
    fr.path(
      `M ${topX - tw / 2},${yTop} L ${topX + tw / 2},${yTop} L ${botX + bw / 2},${yBot} L ${botX - bw / 2},${yBot} Z`,
      { fill: g }
    );
  }
  x.restore();
}


export function drawCrosswalkSignal(fr, sx, groundY, { isRed = false, countdown = '02', t = 0 } = {}) {
  const x = fr.x;
  const topY = groundY - 560;

  fr.rect(sx - 9, topY, 18, groundY - topY, { fill: '#121926' });
  fr.rect(sx + 3, topY, 3.5, groundY - topY, { fill: isRed ? '#FF757A' : '#65E0AC', a: 0.56 });
  // Feathered wet-asphalt reflection pool directly beneath the red/green traffic signal
  const sigCol = isRed ? '#FF4B55' : '#42E69B';
  drawSoftEllipseGlow(x, sx - 18, groundY + 46, 155, 34, sigCol, 0.24, { midStop: 0.42 });
  drawSoftEllipseGlow(x, sx - 18, groundY + 118, 95, 76, sigCol, 0.12, { midStop: 0.50 });

  const bx = sx - 135;
  const by = topY + 34;
  fr.rect(bx + 96, by + 68, 44, 14, { fill: '#161F2E' });
  fr.rect(bx, by, 108, 224, { r: 12, fill: '#111722', stroke: '#344662', w: 2.5 });
  fr.rect(bx - 6, by + 16, 120, 8, { r: 3, fill: '#1B2536' });
  fr.rect(bx - 6, by + 114, 120, 8, { r: 3, fill: '#1B2536' });

  fr.rect(bx + 14, by + 26, 80, 80, {
    r: 10, fill: isRed ? '#3A1016' : '#141922', stroke: isRed ? '#FF5E66' : '#263244', w: 2,
  });
  if (isRed) {
    const pulse = 0.88 + 0.12 * Math.sin(t * 7);
    const rg = x.createRadialGradient(bx + 54, by + 66, 10, bx + 54, by + 66, 330);
    rg.addColorStop(0, rgba('#FF4652', 0.62 * pulse));
    rg.addColorStop(0.35, rgba('#FF3B47', 0.25 * pulse));
    rg.addColorStop(1, 'rgba(255, 59, 71, 0)');
    fr.circle(bx + 54, by + 66, 330, { fill: rg });
    fr.circle(bx + 54, by + 47, 7, { fill: '#FF6B72', glow: 18, glowColor: '#FF3B47', glowA: 0.95 });
    fr.rect(bx + 46, by + 57, 16, 22, { r: 4, fill: '#FF6B72', glow: 14, glowColor: '#FF3B47', glowA: 0.9 });
    fr.line(bx + 49, by + 79, bx + 49, by + 95, { color: '#FF6B72', w: 4.5 });
    fr.line(bx + 59, by + 79, bx + 59, by + 95, { color: '#FF6B72', w: 4.5 });
  } else {
    fr.circle(bx + 54, by + 66, 14, { fill: '#2B1B1F', a: 0.5 });
  }

  fr.rect(bx + 14, by + 124, 80, 80, {
    r: 10, fill: !isRed ? '#0D3326' : '#141922', stroke: !isRed ? '#45E89E' : '#263244', w: 2,
  });
  if (!isRed) {
    const gg = x.createRadialGradient(bx + 54, by + 164, 10, bx + 54, by + 164, 320);
    gg.addColorStop(0, 'rgba(69, 232, 158, 0.58)');
    gg.addColorStop(0.38, 'rgba(42, 200, 134, 0.22)');
    gg.addColorStop(1, 'rgba(42, 200, 134, 0)');
    fr.circle(bx + 54, by + 164, 320, { fill: gg });
    fr.circle(bx + 54, by + 143, 6.5, { fill: '#6BF7B8', glow: 16, glowColor: '#36DF94', glowA: 0.95 });
    fr.path(`M ${bx + 54},${by + 153} L ${bx + 52},${by + 173} L ${bx + 40},${by + 192}`, {
      color: '#6BF7B8', w: 4.5, glow: 12, glowColor: '#36DF94', glowA: 0.9,
    });
    fr.path(`M ${bx + 52},${by + 172} L ${bx + 67},${by + 191}`, { color: '#6BF7B8', w: 4.5 });
    fr.path(`M ${bx + 41},${by + 165} L ${bx + 53},${by + 157} L ${bx + 66},${by + 166}`, { color: '#6BF7B8', w: 4 });
  } else {
    fr.circle(bx + 54, by + 164, 14, { fill: '#152922', a: 0.5 });
  }

  fr.rect(bx + 14, by - 54, 80, 44, { r: 7, fill: '#0C111B', stroke: '#33455E', w: 2 });
  fr.text(countdown, bx + 54, by - 31, {
    font: 'mono', size: 28, color: isRed ? '#FF5E66' : '#58F2AC', shadow: 0.8,
  });
}

