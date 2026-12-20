/**
 * video-style-kit — styles/anime-rain-cinema/rain-actors.js
 * Anime rain-night character rigs: umbrella walkers, shared-umbrella couple,
 * seated bus-shelter figure, low-angle bipedal stride close-ups, and
 * depth-of-field blurred crowd passersby.
 */
import { clamp, lerp, seg } from '../../core/math.js';
import { rgba, E, ss, drawSoftEllipseGlow } from '../../core/canvas-dsl.js';
import { drawUmbrellaRainSplashes } from './cinema-fx.js';
import { drawBreathMist } from './street-world.js';
import { drawHeadFrequencyOrb, drawOrbHarmonyArc } from '../science-macro/huygens-pendulum.js';

export function drawSingleBlurredPedestrian(fr, px, groundY, {
  scale = 1, dir = 1, phase = 0, alpha = 0.28, rimCol = '#7FA8CE', isFg = false,
} = {}) {
  const x = fr.x;
  const s = scale;
  const step = Math.sin(phase);
  const bob = Math.abs(Math.cos(phase)) * 4.5;

  // Soft multi-pass feathered silhouette (defocused bokeh-blur feel without expensive filter)
  const passes = isFg
    ? [[1.14, 0.26], [1.05, 0.44], [1.0, 0.62]]
    : [[1.09, 0.30], [1.0, 0.65]];

  for (const [infl, pa] of passes) {
    fr.g({ at: [px, groundY - bob * s], s: [s * dir * infl, s * infl], a: alpha * pa }, () => {
      // Soft legs
      fr.path(`M -8,-84 L ${-step * 22 - 8},-2 L ${-step * 22 + 10},-2 L 4,-84 Z`, { fill: '#080E19' });
      fr.path(`M -3,-84 L ${step * 22 - 8},-2 L ${step * 22 + 10},-2 L 9,-84 Z`, { fill: '#09101D' });
      // Blurred coat torso
      fr.path('M -24,-214 C -32,-158 -38,-112 -42,-56 L 34,-60 C 30,-114 26,-160 20,-214 Z', { fill: '#0A1120' });
      // Soft head
      fr.circle(2, -238, 22, { fill: '#090F1C' });
      // Blurred umbrella canopy
      fr.path('M -126,-276 C -112,-342 -50,-362 0,-362 C 50,-362 112,-342 126,-276 Q 0,-292 -126,-276 Z', { fill: '#0E192C' });
    });
  }
  // Subtle rain-mist rim glow on umbrella top & wet ground reflection
  fr.g({ at: [px, groundY - bob * s], s: [s * dir, s], a: alpha * 0.55 }, () => {
    fr.path('M -114,-282 C -96,-336 -44,-356 0,-356 C 44,-356 96,-336 114,-282', {
      color: rimCol, w: isFg ? 5 : 2.6, a: 0.42,
    });
  });
  if (!isFg) {
    const rg = x.createLinearGradient(px, groundY + 4 * s, px, groundY + 95 * s);
    rg.addColorStop(0, rgba('#0A1220', alpha * 0.55));
    rg.addColorStop(1, 'rgba(10,18,32,0)');
    fr.ellipse(px, groundY + 34 * s, 32 * s, 44 * s, { fill: rg });
  }
}

export function drawBlurredPassersby(fr, t, {
  layer = 'mid',      // 'mid' | 'fg' | 'bg'
  count = 3,
  seed = 1,
  yBase = 684,
  alpha = 0.30,
  speed = 110,
  xMin = -180,
  xMax = fr.W + 180,
  rimCol = '#8AB8E0',
  scaleOverride = null,
} = {}) {
  const span = xMax - xMin;
  for (let i = 0; i < count; i++) {
    const h = ((seed * 37 + i * 97) % 100) / 100;
    const dir = (i % 2 === 0) ? 1 : -1;
    const sp = speed * (0.78 + h * 0.48);
    const raw = (h * span + t * sp * dir) % span;
    const px = xMin + (raw < 0 ? raw + span : raw);
    const sc = scaleOverride !== null
      ? scaleOverride * (0.88 + h * 0.24)
      : (layer === 'fg' ? lerp(1.38, 1.72, h) : (layer === 'bg' ? lerp(0.42, 0.56, h) : lerp(0.56, 0.72, h)));
    const py = yBase + (h - 0.5) * (layer === 'fg' ? 56 : 24);
    const phase = t * (layer === 'fg' ? 3.8 : 4.6) + i * 2.1;
    drawSingleBlurredPedestrian(fr, px, py, {
      scale: sc, dir, phase, alpha: alpha * (0.82 + 0.32 * h), rimCol, isFg: layer === 'fg',
    });
  }
}

export function drawBlurredPassingLegs(fr, t, { yGround = 515, count = 3, alpha = 0.22 } = {}) {
  // Soft defocused passersby walking behind in low-angle footstep close-ups (Shots 3 & 14)
  const span = fr.W + 420;
  for (let i = 0; i < count; i++) {
    const dir = i % 2 === 0 ? 1 : -1;
    const sp = 145 + i * 38;
    const raw = ((i * 640 + t * sp * dir) % span);
    const px = -210 + (raw < 0 ? raw + span : raw);
    const ph = t * 5.0 + i * 1.9;
    const st = Math.sin(ph) * 58;
    for (const [wBoost, pa] of [[14, 0.32], [0, 0.65]]) {
      fr.g({ at: [px, yGround], a: alpha * pa }, () => {
        fr.path(`M -34,-340 L ${-st - 26 - wBoost * 0.5},0 L ${-st + 24 + wBoost * 0.5},0 L 14,-340 Z`, { fill: '#09101E' });
        fr.path(`M -10,-340 L ${st - 26 - wBoost * 0.5},0 L ${st + 26 + wBoost * 0.5},0 L 38,-340 Z`, { fill: '#0C1526' });
        fr.path(`M -76,-520 L 76,-520 L 66,-220 L -86,-220 Z`, { fill: '#0A1221' });
      });
    }
  }
}


export function drawUmbrellaWalker(fr, px, groundY, {
  scale = 1, dir = 1, stridePhase = 0, strideAmp = 1, lean = 0.04, lookBack = false,
  umbTilt = 0, coatColor = '#1C2638', coatHighlight = '#4D6A8F',
  umbColor = '#4BA3C7', umbGlow = '#7BC8F2', umbRim = '#BCE9FF',
  warmUnder = false, warmRimBoost = 0, redTint = 0, alpha = 1, t = 0, breath = false,
} = {}) {
  const x = fr.x;
  const s = scale;
  const step = Math.sin(stridePhase) * strideAmp;
  const bob = Math.abs(Math.cos(stridePhase)) * 5 * strideAmp;

  // Soft wet-asphalt inverted silhouette & umbrella reflection
  {
    const rx = px;
    const ry = groundY + 12 * s;
    const refCoat = x.createLinearGradient(rx, ry, rx, ry + 135 * s);
    refCoat.addColorStop(0, rgba(coatColor, 0.34 * alpha));
    refCoat.addColorStop(0.65, rgba(coatColor, 0.12 * alpha));
    refCoat.addColorStop(1, rgba(coatColor, 0));
    fr.path(`M ${rx - 22 * s},${ry} L ${rx + 22 * s},${ry} L ${rx + 36 * s},${ry + 128 * s} L ${rx - 36 * s},${ry + 128 * s} Z`, { fill: refCoat });
    drawSoftEllipseGlow(x, rx + dir * 12 * s, ry + 124 * s, 108 * s, 28 * s, umbGlow, (warmUnder ? 0.28 : 0.20) * alpha);
  }
  drawSoftEllipseGlow(x, px, groundY + 6 * s, 56 * s, 13 * s, '#05080E', 0.64 * alpha, { midStop: 0.55, composite: 'source-over' });
  if (warmUnder) {
    drawSoftEllipseGlow(x, px, groundY + 24 * s, 165 * s, 38 * s, umbGlow, 0.32 * alpha, { midStop: 0.42 });
  }

  const strike = Math.max(0, 1 - Math.abs(Math.sin(stridePhase)) * 2.4);
  if (strike > 0.04 && strideAmp > 0.25) {
    const r = (1 - strike) * 40 * s + 10 * s;
    fr.ellipse(px - dir * step * 18 * s, groundY + 4 * s, r, r * 0.24, {
      color: umbRim, w: 1.6, a: strike * 0.52 * alpha,
    });
  }

  fr.g({ at: [px, groundY - bob * s], s: [s * dir, s], a: alpha }, () => {
    const backFootX = -step * 26;
    const frontFootX = step * 26;
    fr.path(`M -8,-88 L ${backFootX - 7},-6 L ${backFootX + 12},-6 L 4,-88 Z`, { fill: '#0D131F' });
    fr.path(`M -4,-88 L ${frontFootX - 7},-4 L ${frontFootX + 13},-4 L 9,-88 Z`, { fill: '#121A2A' });
    fr.ellipse(backFootX + 5, -5, 13, 5.5, { fill: '#080C14' });
    fr.ellipse(frontFootX + 6, -3, 14, 5.8, { fill: '#0A0F1A' });

    fr.g({ rot: lean }, () => {
      const windFlutter = Math.sin(t * 4.2 + px * 0.02) * 3.5;
      const hemFlare = Math.abs(step) * 9 + Math.abs(windFlutter);
      const coatGrad = x.createLinearGradient(-32, -212, 28, -64);
      coatGrad.addColorStop(0, '#0B0F18');
      coatGrad.addColorStop(0.55, coatColor);
      coatGrad.addColorStop(1, warmUnder ? '#574239' : '#25354E');
      fr.path(
        `M -20,-212 C -26,-162 -34,-118 ${-38 - hemFlare},-62 L ${30 + hemFlare * 0.5},-66 C 28,-118 24,-162 20,-212 Z`,
        { fill: coatGrad }
      );
      // Tailored coat lapel fold + subtle draped fabric pleat shadow & soft shoulder highlight
      fr.path(`M -2,-206 L ${-6 - hemFlare * 0.2},-64`, { color: '#080D16', w: 4.5, a: 0.30 });
      fr.path(`M 8,-204 L ${10 + hemFlare * 0.15},-74`, { color: warmUnder ? '#8A6B58' : '#3C567A', w: 1.8, a: 0.24 });
      fr.path('M -16,-212 L -5,-196 L 9,-200 L 18,-212', { color: warmUnder ? '#6B5246' : '#2E4361', w: 2.0, a: 0.55 });

      // Cinema Rim Light along leading edge + shoulder
      const leadRim = redTint > 0.1 ? '#FF787E' : (warmRimBoost > 0.2 ? '#FCE09B' : coatHighlight);
      fr.path(
        `M 16,-210 C 21,-162 24,-118 ${26 + hemFlare * 0.5},-66`,
        { color: leadRim, w: 3.4, a: 0.82, glow: 8, glowColor: leadRim, glowA: 0.45 }
      );
      if (warmRimBoost > 0.1 || warmUnder) {
        fr.path(`M -18,-210 C -23,-162 -30,-118 ${-34 - hemFlare},-62`, {
          color: '#FBD47C', w: 2.8, a: 0.62 * Math.max(warmRimBoost, warmUnder ? 0.65 : 0),
        });
      }
      // Scarf with slight wind tail
      fr.path('M -18,-216 Q 2,-202 22,-216 L 18,-198 Q 0,-188 -16,-198 Z', {
        fill: warmUnder ? '#945B3B' : '#2A3F5D',
      });
      fr.path(`M -16,-204 Q ${-30 - windFlutter},-188 ${-36 - windFlutter * 1.4},-168`, {
        color: warmUnder ? '#8A5638' : '#243752', w: 8, a: 0.9,
      });

      const hx = lookBack ? -6 : 3;
      // Layered organic anime hair silhouette instead of plain sphere
      fr.circle(hx, -238, 21, { fill: '#141B29' });
      if (warmUnder) {
        // Soft shoulder-length bob hair contour with subtle nape strand & warm wet-hair crown sheen
        fr.path(`M ${hx - 21},-242 C ${hx - 26},-222 ${hx - 24},-208 ${hx - 14},-204 L ${hx + 15},-209 C ${hx + 23},-222 ${hx + 21},-244 ${hx},-259 C ${hx - 16},-259 ${hx - 22},-250 ${hx - 21},-242 Z`, { fill: '#191822' });
        fr.path(`M ${hx - 18},-216 Q ${hx - 24},-206 ${hx - 19},-198`, { color: '#1D1B26', w: 3.2, a: 0.85 });
        fr.path(`M ${hx - 11},-253 Q ${hx + 2},-256 ${hx + 12},-248`, { color: '#FDE6B2', w: 1.6, a: 0.42 });
      } else {
        // Crisp short tousled hair crown with sculpted bangs & cool rain-sheen catchlight
        fr.path(`M ${hx - 20},-240 C ${hx - 22},-257 ${hx - 6},-263 ${hx + 6},-260 C ${hx + 19},-258 ${hx + 24},-247 ${hx + 20},-234 L ${hx + 12},-221 L ${hx - 15},-221 Z`, { fill: '#121928' });
        fr.path(`M ${hx + 16},-246 L ${hx + 22},-238 L ${hx + 14},-235`, { fill: '#121928' });
        fr.path(`M ${hx - 10},-256 Q ${hx + 3},-258 ${hx + 14},-249`, { color: '#B4E3FC', w: 1.6, a: 0.40 });
      }
      fr.arc(hx + (lookBack ? -3 : 4), -238, 20, lookBack ? 2.0 : -0.75, lookBack ? 4.3 : 0.95, {
        color: redTint > 0.1 ? '#FF8B8E' : (warmRimBoost > 0.2 ? '#FCE09B' : (warmUnder ? '#FCE0A2' : '#A4DCFA')),
        w: 2.7, a: 0.90, glow: 8, glowColor: warmUnder ? '#FBD47C' : '#7BC8F2', glowA: 0.42,
      });

      if (breath) {
        drawBreathMist(fr, hx + (lookBack ? -18 : 18), -230, t, { dir: lookBack ? -1 : 1, scale: 0.85 });
      }

      fr.path('M 8,-196 L 26,-168 L 22,-192', { color: coatColor, w: 12 });
      // Curved wooden J-handle hook + metallic umbrella shaft + soft canopy bounce light on shoulders
      fr.arc(26, -180, 6.5, 0, Math.PI, { color: warmUnder ? '#8A5638' : '#3C5473', w: 3.0, a: 0.88 });
      fr.line(22, -184, 20 + umbTilt * 36, -326, { color: '#D8E4F2', w: 2.6, a: 0.84 });
      drawSoftEllipseGlow(x, 0, -214, 34, 16, warmUnder ? '#FCE0A2' : '#9AD8FA', 0.16);

      fr.g({ at: [20 + umbTilt * 24, -280], rot: lean * 0.6 + umbTilt + Math.sin(t * 2.1 + px * 0.01) * 0.012 }, () => {
        const ug = x.createRadialGradient(0, -14, 10, 0, 12, 134);
        ug.addColorStop(0, rgba(umbGlow, warmUnder ? 0.38 : 0.24));
        ug.addColorStop(1, rgba(umbGlow, 0));
        fr.ellipse(0, 8, 134, 50, { fill: ug });

        const cg = x.createLinearGradient(0, -68, 0, 6);
        cg.addColorStop(0, umbColor);
        cg.addColorStop(1, rgba(umbColor, 0.72));
        fr.path(
          'M -118,4 C -106,-56 -48,-76 0,-76 C 48,-76 106,-56 118,4 Q 82,-6 48,4 Q 0,-8 -48,4 Q -82,-6 -118,4 Z',
          { fill: cg }
        );
        // Subsurface streetlight glow transmitting through translucent umbrella fabric
        const ssg = x.createRadialGradient(-18, -46, 6, 0, -34, 92);
        ssg.addColorStop(0, rgba('#FFF8E4', warmUnder ? 0.34 : 0.22));
        ssg.addColorStop(0.6, rgba(umbGlow, 0.12));
        ssg.addColorStop(1, rgba(umbGlow, 0));
        fr.ellipse(0, -34, 94, 42, { fill: ssg });
        fr.path('M 0,-76 Q -52,-44 -48,4', { color: umbRim, w: 1.5, a: 0.46 });
        fr.path('M 0,-76 Q 52,-44 48,4', { color: umbRim, w: 1.5, a: 0.46 });
        fr.line(0, -76, 0, 2, { color: umbRim, w: 1.3, a: 0.36 });
        // Translucent wet water-film highlight clinging along bottom scalloped edge
        fr.path('M -116,4 Q -82,-6 -48,4 Q 0,-8 48,4 Q 82,-6 116,4', { color: '#FFFFFF', w: 1.4, a: 0.34 });
        fr.path('M -112,-2 C -96,-54 -44,-74 0,-74 C 44,-74 96,-54 112,-2', {
          color: redTint > 0.1 ? '#FF8F94' : (warmRimBoost > 0.25 ? '#FCE6AF' : umbRim),
          w: 3.4, a: 0.85, glow: 14,
          glowColor: redTint > 0.1 ? '#FF555E' : (warmRimBoost > 0.25 ? '#FBD47C' : umbGlow), glowA: 0.6,
        });
        fr.line(0, -76, 0, -90, { color: '#DCE8F7', w: 2.8 });
        // P1: Raindrop splashes & rim drips on umbrella canopy
        drawUmbrellaRainSplashes(fr, 114, t, umbRim);
      });
    });
  });
}

export function drawSeatedWaitingPerson(fr, px, benchY, { scale = 1, t = 0 } = {}) {
  const breathe = Math.sin(t * 2.1) * 1.8;
  fr.g({ at: [px, benchY], s: scale }, () => {
    fr.g({ at: [54, -2], rot: 0.22 }, () => {
      fr.line(0, -116, 0, 88, { color: '#D0DCEB', w: 3.2 });
      fr.path('M -12,-94 L 12,-94 L 6,34 L -6,34 Z', { fill: '#D99438' });
      fr.path('M -12,-94 L 12,-94 L 6,34', { color: '#FFF0B8', w: 1.8, a: 0.72 });
      fr.arc(9, -114, 9, Math.PI, 0, { color: '#8A5638', w: 4 });
    });
    fr.path('M -18,-10 L 14,-10 L 22,82 L 4,82 L -2,12 L -22,12 Z', { fill: '#181415' });
    fr.path('M -28,-6 L 2,-6 L 10,84 L -8,84 L -14,14 L -30,14 Z', { fill: '#221B1A' });
    fr.ellipse(16, 84, 17, 6.5, { fill: '#4E3120' });
    fr.ellipse(4, 86, 17, 6.5, { fill: '#5F3C27' });
    fr.g({ at: [0, breathe] }, () => {
      const sCoatGrad = fr.x.createLinearGradient(-34, -124, 24, 6);
      sCoatGrad.addColorStop(0, '#4E3B33');
      sCoatGrad.addColorStop(0.5, '#3B2F2B');
      sCoatGrad.addColorStop(1, '#261E1C');
      fr.path('M -32,-124 C -36,-76 -34,-28 -32,6 L 26,6 C 28,-28 24,-78 18,-124 Z', { fill: sCoatGrad });
      fr.path('M -8,-118 L -10,4', { color: '#1B1413', w: 3.5, a: 0.30 });
      fr.path('M -30,-122 C -34,-78 -33,-30 -31,4', {
        color: '#FBD47C', w: 3.4, a: 0.84, glow: 8, glowColor: '#FBD47C', glowA: 0.45,
      });
      fr.path('M -22,-130 Q -2,-114 20,-128 L 16,-108 Q -2,-98 -20,-110 Z', { fill: '#945B3C' });
      fr.path('M -16,-114 Q -24,-96 -22,-76', { color: '#834D32', w: 6.5, a: 0.88 });
      fr.path('M -14,-102 Q 14,-74 22,-32', { color: '#4A3933', w: 14 });
      // Layered anime shoulder-length bob hair silhouette + nape strands + warm backlit rim
      fr.path('M -25,-156 C -29,-136 -26,-122 -16,-118 L 12,-120 C 20,-130 20,-156 -2,-173 C -18,-173 -26,-164 -25,-156 Z', { fill: '#171721' });
      fr.path('M -22,-132 Q -27,-120 -20,-112', { color: '#1A1824', w: 3.4, a: 0.85 });
      fr.path('M -12,-167 Q -1,-170 9,-162', { color: '#FFE8B4', w: 1.8, a: 0.45 });
      fr.path('M -22,-160 C -26,-142 -23,-128 -16,-122', { color: '#FCE2A2', w: 2.8, a: 0.88, glow: 8, glowColor: '#FBD47C', glowA: 0.45 });
      fr.arc(-4, -153, 19.5, 3.3, 4.9, { color: '#FBD47C', w: 2.2, a: 0.62 });
      drawBreathMist(fr, 18, -146, t, { dir: 1, scale: 0.82, alpha: 0.36 });
    });
  });
}

export function drawSingleLegAndShoe(fr, hipX, hipY, footX, footY, {
  isWarm = true, isBack = false, footRot = 0, scale = 1, accent = '#FBD47C',
} = {}) {
  const s = scale;
  const bodyMain = isWarm ? (isBack ? '#492D1D' : '#654029') : (isBack ? '#121B2B' : '#1B283D');
  const bodyDark = isWarm ? '#2E1B11' : '#0C121D';
  const rimCol = isWarm ? (isBack ? '#C79B60' : '#F8CE84') : (isBack ? '#5D9AC2' : '#94DBFF');
  const pantCol = isWarm ? (isBack ? '#211B18' : '#2D2420') : (isBack ? '#0E1522' : '#141D2E');

  const ankleX = footX - 42 * s;
  const ankleY = footY - 76 * s;
  fr.path(
    `M ${hipX - 46 * s},${hipY} L ${hipX + 42 * s},${hipY} L ${ankleX + 36 * s},${ankleY} L ${ankleX - 38 * s},${ankleY} Z`,
    { fill: pantCol }
  );
  fr.line(hipX + 38 * s, hipY, ankleX + 33 * s, ankleY, { color: rimCol, w: 2.8 * s, a: isBack ? 0.30 : 0.56 });

  fr.g({ at: [footX, footY], rot: footRot, s }, () => {
    fr.path(
      'M -80,-78 L -8,-78 C 4,-48 34,-28 84,-20 C 110,-15 120,-4 116,8 L -86,8 C -90,-18 -86,-52 -80,-78 Z',
      { fill: bodyMain }
    );
    fr.path('M -88,2 L 118,2 L 114,15 L 14,15 L -10,9 L -36,9 L -42,16 L -88,16 Z', { fill: bodyDark });
    fr.line(-84, 3, 114, 3, { color: rimCol, w: 2.4, a: isBack ? 0.48 : 0.85 });
    fr.path('M 32,-24 C 64,-19 92,-12 106,-3', {
      color: rimCol, w: 3.4, a: isBack ? 0.48 : 0.88,
      glow: isBack ? 0 : 12, glowColor: accent, glowA: 0.55,
    });
    // Wet leather toe specular highlight & subtle heel moisture rim
    fr.path('M 48,-16 C 72,-13 94,-8 106,-1', { color: '#FFFFFF', w: 1.8, a: isBack ? 0.16 : 0.42 });
    fr.path('M -78,-68 L -82,-8', { color: rimCol, w: 1.8, a: isBack ? 0.18 : 0.36 });
    for (let i = 0; i < 3; i++) {
      const lx = -8 + i * 14;
      const ly = -60 + i * 11;
      fr.line(lx, ly, lx + 11, ly - 4, { color: isWarm ? '#C99B6B' : '#6588AE', w: 2.4, a: isBack ? 0.5 : 0.82 });
    }
  });
}

export function drawBipedalCloseUp(fr, centerX, groundY, {
  variant = 'warm', walkPhase = 0, strideAmp = 1, scale = 1, accent = '#FBD47C', t = 0, splashIntensity = 0,
} = {}) {
  const x = fr.x;
  const isWarm = variant === 'warm';
  const s = scale;
  const strideX = 116 * s;

  function footKinematics(ph) {
    const swing = Math.sin(ph);
    const vel = Math.cos(ph);
    const fx = centerX + swing * strideX * strideAmp;
    const lift = vel > 0 ? Math.pow(vel, 1.3) * 23 * s * strideAmp : 0;
    const rot = vel > 0 ? -swing * 0.10 * strideAmp : (swing < -0.35 ? 0.08 * strideAmp : 0);
    return { fx, fy: groundY - lift, rot, planted: vel <= 0.08 };
  }

  let fBack, fFront;
  if (strideAmp < 0.08) {
    fBack = { fx: centerX - 72 * s, fy: groundY, rot: 0, planted: true };
    fFront = { fx: centerX + 68 * s, fy: groundY, rot: 0, planted: true };
  } else {
    fBack = footKinematics(walkPhase + Math.PI);
    fFront = footKinematics(walkPhase);
  }

  const bodyBob = Math.abs(Math.sin(walkPhase)) * 4.8 * s * strideAmp;
  const hipY = groundY - 365 * s - bodyBob;

  drawSoftEllipseGlow(x, centerX, groundY + 22 * s, 290 * s, 54 * s, accent, 0.28, { midStop: 0.44 });

  // Silky feathered wet-asphalt reflection & contact shadow beneath each shoe
  for (const foot of [fBack, fFront]) {
    const gap = Math.max(0, groundY - foot.fy);
    const invA = Math.max(0.08, 0.34 - gap * 0.008);
    drawSoftEllipseGlow(x, foot.fx + 10 * s, groundY + 12 * s, 92 * s, 18 * s, '#05080F', 0.52, { midStop: 0.5, composite: 'source-over' });
    drawSoftEllipseGlow(x, foot.fx + 16 * s, groundY + (42 + gap * 0.65) * s, 108 * s, 30 * s, accent, invA * 0.58, { midStop: 0.42 });
  }

  for (const foot of [fBack, fFront]) {
    if (foot.planted) {
      for (let k = 0; k < 2; k++) {
        const cyc = ((t * 1.1 + k * 0.5 + (foot === fBack ? 0.25 : 0)) % 1);
        fr.ellipse(foot.fx + 10 * s, groundY + 10 * s, (48 + cyc * 145) * s, (11 + cyc * 34) * s, {
          color: accent, w: 2.0 - cyc * 0.9, a: (1 - cyc) * 0.48,
        });
      }
    }
  }

  drawSingleLegAndShoe(fr, centerX - 18 * s, hipY, fBack.fx, fBack.fy - 8 * s, {
    isWarm, isBack: true, footRot: fBack.rot, scale: s * 0.96, accent,
  });
  drawSingleLegAndShoe(fr, centerX + 14 * s, hipY, fFront.fx, fFront.fy, {
    isWarm, isBack: false, footRot: fFront.rot, scale: s, accent,
  });

  const coatCol = isWarm ? '#3F2F27' : '#172336';
  const rimCol = isWarm ? '#F7C97E' : '#8AD4F7';
  const hemY = groundY - 305 * s - bodyBob;
  const sway = Math.sin(walkPhase) * 20 * s * strideAmp;
  fr.path(
    `M ${centerX - 165 * s},-120 L ${centerX + 135 * s},-120 L ${centerX + 125 * s + sway * 0.4},${hemY} Q ${centerX - 10 * s},${hemY + 22 * s} ${centerX - 175 * s - Math.abs(sway) * 0.6},${hemY - 8 * s} Z`,
    { fill: coatCol }
  );
  fr.line(centerX + 132 * s, -120, centerX + 122 * s + sway * 0.4, hemY, {
    color: rimCol, w: 3.6 * s, a: 0.68, glow: 8, glowColor: rimCol, glowA: 0.35,
  });
  // Delicate rain droplets falling from the wet coat hem
  for (let di = 0; di < 4; di++) {
    const cyc = (t * (1.7 + di * 0.28) + di * 0.27 + (isWarm ? 0 : 0.4)) % 1;
    const dx = centerX - 110 * s + di * 76 * s;
    const dy = hemY + 6 * s + cyc * cyc * 145 * s;
    fr.line(dx, dy - 10 * s, dx, dy, { color: rimCol, w: 1.4 * s, a: (1 - cyc) * 0.52 });
  }

  if (splashIntensity > 0.05) {
    const movingFoot = fFront.planted ? fBack : fFront;
    for (let k = 0; k < 10; k++) {
      const cyc = (t * 2.5 + k * 0.11) % 1;
      const vx = (78 + (k % 3) * 34) * s;
      const vy = (38 + (k % 2) * 20) * s;
      const dx = movingFoot.fx - 52 * s - cyc * vx;
      const dy = groundY - Math.sin(cyc * Math.PI) * vy;
      const prevCyc = Math.max(0, cyc - 0.06);
      const px = movingFoot.fx - 52 * s - prevCyc * vx;
      const py = groundY - Math.sin(prevCyc * Math.PI) * vy;
      fr.line(px, py, dx, dy, { color: '#E8F7FF', w: (1.5 + (k % 2) * 0.7) * s, a: (1 - cyc) * 0.62 * splashIntensity });
      fr.circle(dx, dy, (2.2 + (k % 2) * 1.3) * s, { fill: '#F4FBFF', a: (1 - cyc) * 0.84 * splashIntensity });
    }
  }
  // Wet-asphalt specular micro-glints shimmering along the planted shoe ripple ring
  for (const foot of [fBack, fFront]) {
    if (foot.planted) {
      for (let gi = 0; gi < 3; gi++) {
        const ga = 0.25 + gi * 0.95 + Math.sin(t * 2.1 + gi) * 0.15;
        const gx = foot.fx + 10 * s + Math.cos(ga) * (54 + gi * 18) * s;
        const gy = groundY + 10 * s + Math.sin(ga) * (12 + gi * 4) * s;
        const gl = 0.35 + 0.65 * Math.pow(Math.sin(t * 4.2 + gi * 1.9), 2);
        fr.ellipse(gx, gy, 5.5 * s, 1.4 * s, { fill: '#FFF7E0', a: 0.38 * gl });
      }
    }
  }
}


export function drawSharedUmbrellaCouple(fr, cx, groundY, {
  scale = 1, stridePhase = 0, strideAmp = 0.75, umbTilt = -0.10, holdingHands = true, alpha = 1, t = 0,
} = {}) {
  const x = fr.x;
  const s = scale;
  const step = Math.sin(stridePhase) * strideAmp;
  const bob = Math.abs(Math.cos(stridePhase)) * 4.5 * strideAmp;

  // Soft inverted wet-asphalt reflection of the couple & shared warm umbrella
  {
    const ry = groundY + 10 * s;
    const rc = x.createLinearGradient(cx, ry, cx, ry + 150 * s);
    rc.addColorStop(0, rgba('#1B1D24', 0.36 * alpha));
    rc.addColorStop(0.65, rgba('#1B1D24', 0.12 * alpha));
    rc.addColorStop(1, 'rgba(27,29,36,0)');
    fr.path(`M ${cx - 52 * s},${ry} L ${cx + 52 * s},${ry} L ${cx + 68 * s},${ry + 142 * s} L ${cx - 68 * s},${ry + 142 * s} Z`, { fill: rc });
    drawSoftEllipseGlow(x, cx, ry + 134 * s, 148 * s, 36 * s, '#FBD47C', 0.30 * alpha);
  }
  drawSoftEllipseGlow(x, cx, groundY + 22 * s, 215 * s, 50 * s, '#FBD47C', 0.34 * alpha, { midStop: 0.44 });

  const strike = Math.max(0, 1 - Math.abs(Math.sin(stridePhase)) * 2.5);
  if (strike > 0.05 && strideAmp > 0.2) {
    const r = (1 - strike) * 46 * s + 14 * s;
    fr.ellipse(cx, groundY + 6 * s, r, r * 0.24, { color: '#FCE6AF', w: 1.7, a: strike * 0.5 * alpha });
  }

  fr.g({ at: [cx, groundY - bob * s], s, a: alpha }, () => {
    fr.g({ at: [-34, 0] }, () => {
      const bf = -step * 22;
      const ff = step * 22;
      fr.path(`M -7,-84 L ${bf - 6},-5 L ${bf + 11},-5 L 4,-84 Z`, { fill: '#121012' });
      fr.path(`M -3,-84 L ${ff - 6},-3 L ${ff + 12},-3 L 8,-84 Z`, { fill: '#191516' });
      fr.ellipse(bf + 4, -4, 12, 5, { fill: '#3A2316' });
      fr.ellipse(ff + 5, -2, 13, 5.2, { fill: '#4E3120' });
      const wCoat = x.createLinearGradient(-32, -202, 22, -60);
      wCoat.addColorStop(0, '#544037'); wCoat.addColorStop(0.55, '#3F312C'); wCoat.addColorStop(1, '#2B211E');
      fr.path(`M -19,-202 C -25,-154 -32,-112 ${-36 - Math.abs(step) * 6},-58 L 24,-62 C 23,-112 20,-154 17,-202 Z`, { fill: wCoat });
      fr.path('M -4,-196 L -8,-62', { color: '#1B1413', w: 3.5, a: 0.28 });
      fr.path('M -18,-200 C -23,-154 -30,-112 -33,-60', { color: '#FBD47C', w: 3.2, a: 0.8, glow: 8, glowColor: '#FBD47C', glowA: 0.4 });
      fr.path('M -17,-206 Q 1,-192 19,-206 L 15,-188 Q 0,-178 -15,-188 Z', { fill: '#945B3C' });
      fr.path('M -15,-192 Q -24,-176 -26,-158', { color: '#844F33', w: 6.5, a: 0.88 });
      fr.path('M -20,-232 C -23,-214 -21,-204 -12,-200 L 12,-202 C 20,-212 20,-234 0,-249 C -15,-249 -21,-240 -20,-232 Z', { fill: '#181822' });
      fr.path('M -10,-244 Q 2,-246 11,-239', { color: '#FFE9B5', w: 1.6, a: 0.44 });
      fr.arc(2, -228, 19, -0.75, 0.95, { color: '#FCE09B', w: 2.6, a: 0.88, glow: 8, glowColor: '#FBD47C', glowA: 0.42 });
    });

    fr.g({ at: [34, 0] }, () => {
      const bf = -step * 22;
      const ff = step * 22;
      fr.path(`M -8,-90 L ${bf - 7},-6 L ${bf + 12},-6 L 4,-90 Z`, { fill: '#0C121D' });
      fr.path(`M -4,-90 L ${ff - 7},-4 L ${ff + 13},-4 L 9,-90 Z`, { fill: '#111A2B' });
      fr.ellipse(bf + 5, -5, 13, 5.5, { fill: '#070B12' });
      fr.ellipse(ff + 6, -3, 14, 5.8, { fill: '#090E18' });
      const cCoat = x.createLinearGradient(-30, -218, 28, -66);
      cCoat.addColorStop(0, '#22334C'); cCoat.addColorStop(0.55, '#162235'); cCoat.addColorStop(1, '#0F1827');
      fr.path(`M -20,-218 C -25,-166 -31,-120 -34,-64 L ${32 + Math.abs(step) * 7},-68 C 29,-120 25,-166 20,-218 Z`, { fill: cCoat });
      fr.path('M -18,-214 C -22,-166 -26,-120 -28,-66', { color: '#FBD47C', w: 2.2, a: 0.42 });
      fr.path('M 4,-210 L 6,-68', { color: '#090F1A', w: 3.5, a: 0.30 });
      fr.path('M 17,-216 C 22,-166 26,-120 28,-68', { color: '#9BD6F7', w: 3.0, a: 0.74, glow: 8, glowColor: '#7BC8F2', glowA: 0.38 });
      fr.path('M -18,-222 Q 2,-208 22,-222 L 18,-204 Q 0,-194 -16,-204 Z', { fill: '#2A405E' });
      fr.path('M -22,-246 C -24,-262 -8,-268 4,-265 C 17,-262 21,-251 17,-238 L 10,-226 L -16,-226 Z', { fill: '#121928' });
      fr.path('M -14,-258 Q -2,-261 9,-254', { color: '#FCE5AC', w: 1.6, a: 0.42 });
      fr.arc(-4, -244, 20, 2.1, 4.3, { color: '#FBD47C', w: 2.7, a: 0.88, glow: 8, glowColor: '#FBD47C', glowA: 0.42 });
      fr.g({ at: [28, -118], rot: 0.25 }, () => {
        fr.line(0, -18, 0, 96, { color: '#C6D9EC', w: 2.6 });
        fr.path('M -9,4 L 9,4 L 4,76 L -4,76 Z', { fill: '#3A7FA3' });
        fr.line(7, 4, 3, 76, { color: '#BCE9FF', w: 1.6, a: 0.72 });
      });
    });

    if (holdingHands) {
      const hb = 0.5 + 0.5 * Math.sin(t * 2.55);
      drawSoftEllipseGlow(x, 0, -138, 34 + hb * 10, 26 + hb * 8, '#FBD47C', 0.24 + hb * 0.14, { midStop: 0.42 });
      fr.path('M -16,-156 Q 0,-126 16,-160', { color: '#32292A', w: 11 });
      fr.circle(0, -138, 8.2 + hb * 0.8, { fill: '#F8D8B0', glow: 18 + hb * 6, glowColor: '#FBD47C', glowA: 0.76 + hb * 0.16 });
      for (let m = 0; m < 2; m++) {
        const mp = ((t * 0.48 + m * 0.5) % 1);
        const mx = Math.sin(t * 2.1 + m * 3.1) * (10 + mp * 12);
        const my = -144 - mp * 78;
        const ma = Math.sin(mp * Math.PI) * 0.58;
        fr.circle(mx, my, 2.2 - mp * 0.6, { fill: '#FFF4C8', a: ma, glow: 8, glowColor: '#FBD47C', glowA: ma * 0.8 });
      }
    }

    // Curved wooden J-handle hook & soft warm golden bounce light kissing both characters' shoulders
    fr.arc(15, -178, 7, 0, Math.PI, { color: '#8A5638', w: 3.2, a: 0.90 });
    fr.line(10, -182, 4 + umbTilt * 55, -342, { color: '#E2E9F2', w: 3.0, a: 0.88 });
    drawSoftEllipseGlow(x, 0, -212, 68, 24, '#FCE2A2', 0.20);
    fr.g({ at: [4 + umbTilt * 36, -296], rot: umbTilt + Math.sin(t * 1.9) * 0.010 }, () => {
      const ug = x.createRadialGradient(0, -10, 14, 0, 26, 192);
      ug.addColorStop(0, 'rgba(255, 224, 138, 0.48)');
      ug.addColorStop(0.55, 'rgba(246, 190, 86, 0.18)');
      ug.addColorStop(1, 'rgba(246, 190, 86, 0)');
      fr.ellipse(0, 18, 192, 70, { fill: ug });

      const cg = x.createLinearGradient(0, -82, 0, 10);
      cg.addColorStop(0, '#E39F3E');
      cg.addColorStop(1, 'rgba(217, 148, 56, 0.78)');
      fr.path(
        'M -154,6 C -138,-68 -64,-90 0,-90 C 64,-90 138,-68 154,6 Q 108,-6 62,6 Q 0,-10 -62,6 Q -108,-6 -154,6 Z',
        { fill: cg }
      );
      const cssg = x.createRadialGradient(0, -52, 8, 0, -40, 126);
      cssg.addColorStop(0, 'rgba(255, 248, 220, 0.42)');
      cssg.addColorStop(0.55, 'rgba(251, 212, 124, 0.16)');
      cssg.addColorStop(1, 'rgba(251, 212, 124, 0)');
      fr.ellipse(0, -40, 126, 52, { fill: cssg });
      fr.path('M 0,-90 Q -66,-52 -62,6', { color: '#FFF0B8', w: 1.6, a: 0.48 });
      fr.path('M 0,-90 Q 66,-52 62,6', { color: '#FFF0B8', w: 1.6, a: 0.46 });
      fr.line(0, -90, 0, 4, { color: '#FFF0B8', w: 1.4, a: 0.36 });
      fr.path('M -152,6 Q -108,-6 -62,6 Q 0,-10 62,6 Q 108,-6 152,6', { color: '#FFFDF0', w: 1.6, a: 0.38 });
      fr.path('M -148,-2 C -126,-64 -58,-88 0,-88 C 58,-88 126,-64 148,-2', {
        color: '#FFF4C8', w: 3.8, a: 0.90, glow: 18, glowColor: '#FBD47C', glowA: 0.72,
      });
      fr.line(0, -90, 0, -106, { color: '#EEF5FC', w: 3.0 });
      // P1: Raindrop splashes & drips on shared umbrella
      drawUmbrellaRainSplashes(fr, 148, t, '#FFF4C8');
    });

    // Resynchronized overhead mini-pendulums swinging in exact parallel unison above the shared umbrella
    {
      const angSync = (tt) => Math.sin(tt * 2.8) * 0.56;
      const pL = drawHeadFrequencyOrb(fr, -54, -456, angSync, t, {
        color: '#FBD47C', coreColor: '#FFF9E6', scale: 0.94, alpha: 0.96 * alpha, rodLen: 40,
      });
      const pR = drawHeadFrequencyOrb(fr, 54, -456, angSync, t, {
        color: '#7BC8F2', coreColor: '#EBF8FF', scale: 0.94, alpha: 0.96 * alpha, rodLen: 40,
      });
      drawOrbHarmonyArc(fr, pL, pR, t, { syncMix: 1.0, scale: 1.00, alpha: 0.88 * alpha });
    }
  });
}

// Helper for subtle handheld camera breath (safe inside camS >= 1.02)
