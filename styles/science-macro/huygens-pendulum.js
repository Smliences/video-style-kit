/**
 * video-style-kit — styles/science-macro/huygens-pendulum.js
 * Physics & resonance visualizers: 1665 Huygens coupled dual-pendulum beam
 * with energy-transfer pulses and phase-lock synchronization, plus overhead
 * frequency orbs and harmony arc connectors.
 * Completely isolated from any specific background style (depends only on core/).
 */
import { clamp, lerp, seg } from '../../core/math.js';
import { rgba, E, ss, drawSoftEllipseGlow } from '../../core/canvas-dsl.js';

export function drawHuygensPendulums(fr, cx, topY, t, {
  connected = true,
  syncMix = 1,
  scale = 1,
  alpha = 0.90,
  showCaption = false,
} = {}) {
  const x = fr.x;
  const s = scale;
  const span = 132 * s;
  const rodLen = 114 * s;
  const angAt = (tt) => {
    const base = Math.sin(tt * 2.55) * 0.42;
    const fast = Math.sin(tt * 3.85 + 1.9) * 0.46;
    return [base, lerp(fast, base, syncMix)];
  };
  const [angL, angR] = angAt(t);
  const lx = -span + Math.sin(angL) * rodLen;
  const ly = Math.cos(angL) * rodLen;
  const rx = span + Math.sin(angR) * rodLen;
  const ry = Math.cos(angR) * rodLen;

  fr.g({ at: [cx, topY], a: alpha }, () => {
    // 1. Brushed-brass / luminous coupling beam
    if (connected) {
      const pulse = 0.45 + 0.55 * Math.abs(Math.sin(t * 2.55));
      // Outer warm beam glow
      fr.line(-span - 36 * s, 0, span + 36 * s, 0, {
        color: '#FBD47C', w: 9 * s, a: 0.16 + 0.12 * syncMix, glow: 22, glowColor: '#FBD47C', glowA: 0.5,
      });
      // Metallic brass beam body
      const bg = x.createLinearGradient(-span - 32 * s, 0, span + 32 * s, 0);
      bg.addColorStop(0, '#B9843B');
      bg.addColorStop(0.25, '#FCE2A2');
      bg.addColorStop(0.5, '#FFF5D6');
      bg.addColorStop(0.75, '#FCE2A2');
      bg.addColorStop(1, '#7BC8F2');
      fr.rect(-span - 32 * s, -3.2 * s, (span + 32 * s) * 2, 6.4 * s, { r: 3 * s, fill: bg, a: 0.94 });

      // Delicate mechanical calibration ticks along the beam
      for (let i = -5; i <= 5; i++) {
        const tx = i * (span / 6);
        const th = i === 0 ? 9 * s : 4.5 * s;
        fr.line(tx, -th * 0.5, tx, th * 0.5, { color: '#FFF4D2', w: 1.1 * s, a: 0.45 });
      }
      // Travelling acoustic coupling shimmer pulse along beam
      const waveX = Math.sin(t * 5.1) * span * 0.85;
      const wg = x.createRadialGradient(waveX, 0, 1, waveX, 0, 52 * s);
      wg.addColorStop(0, rgba('#FFF8E2', 0.72 * pulse));
      wg.addColorStop(1, 'rgba(255, 248, 226, 0)');
      fr.ellipse(waveX, 0, 52 * s, 8 * s, { fill: wg });
    } else {
      // Disconnected broken beam with faint crack sparks
      fr.rect(-span - 28 * s, -2.5 * s, span + 2 * s, 5 * s, { r: 2 * s, fill: '#D99E4C', a: 0.78 });
      fr.rect(26 * s, -2.5 * s, span + 2 * s, 5 * s, { r: 2 * s, fill: '#68B9E8', a: 0.78 });
      fr.line(-24 * s, -7 * s, -28 * s, 7 * s, { color: '#FCE2A2', w: 1.5 * s, a: 0.55 });
      fr.line(24 * s, -7 * s, 28 * s, 7 * s, { color: '#A8E0FF', w: 1.5 * s, a: 0.55 });
    }

    // 1a. Faint 12-tooth brass horological escapement wheels rotating behind each pivot
    for (const [side, ang] of [[-1, angL], [1, angR]]) {
      const px = side * span;
      const gCol = side < 0 ? '#FCE2A2' : '#9AD9FA';
      const gR = 19 * s;
      const rot = ang * 1.45 + t * (side < 0 ? 0.22 : lerp(0.36, 0.22, syncMix));
      fr.circle(px, 0, gR, { color: gCol, w: 1.0 * s, a: 0.16 });
      fr.circle(px, 0, gR * 0.52, { color: gCol, w: 0.9 * s, a: 0.12 });
      for (let gi = 0; gi < 12; gi++) {
        const ga = rot + (gi / 12) * Math.PI * 2;
        fr.line(px + Math.cos(ga) * gR, Math.sin(ga) * gR, px + Math.cos(ga) * (gR + 4.2 * s), Math.sin(ga) * (gR + 4.2 * s), {
          color: gCol, w: 1.3 * s, a: 0.18,
        });
      }
      for (let si = 0; si < 4; si++) {
        const sa = rot + (si / 4) * Math.PI * 2;
        fr.line(px, 0, px + Math.cos(sa) * gR, Math.sin(sa) * gR, { color: gCol, w: 0.9 * s, a: 0.13 });
      }
    }

    // 1b. Delicate horological brass phase-calibration arcs beneath each pivot
    for (const side of [-1, 1]) {
      const px = side * span;
      fr.arc(px, 0, rodLen, Math.PI * 0.5 - 0.54, Math.PI * 0.5 + 0.54, {
        color: side < 0 ? '#FCE2A2' : '#9AD9FA', w: 1.0 * s, a: 0.16,
      });
      for (let ti = -3; ti <= 3; ti++) {
        const aTick = Math.PI * 0.5 + ti * 0.16;
        const r0 = rodLen - (ti === 0 ? 7 : 4) * s;
        const r1 = rodLen + (ti === 0 ? 7 : 4) * s;
        fr.line(px + Math.cos(aTick) * r0, Math.sin(aTick) * r0, px + Math.cos(aTick) * r1, Math.sin(aTick) * r1, {
          color: side < 0 ? '#FCE2A2' : '#9AD9FA', w: 1.0 * s, a: ti === 0 ? 0.26 : 0.15,
        });
      }
    }

    // 2. Luminous motion trails behind each pendulum bob
    for (let step = 8; step >= 1; step--) {
      const [pL, pR] = angAt(t - step * 0.032);
      const fade = (1 - step / 9) * 0.28;
      const rad = (11.5 - step * 0.75) * s;
      fr.circle(-span + Math.sin(pL) * rodLen, Math.cos(pL) * rodLen, rad, { fill: '#FBD47C', a: fade });
      fr.circle(span + Math.sin(pR) * rodLen, Math.cos(pR) * rodLen, rad, { fill: '#7BC8F2', a: fade });
    }

    // 3. Subtle phase-lock harmonic resonance wave between bobs when synchronized
    if (connected && syncMix > 0.55) {
      const lockA = (syncMix - 0.55) / 0.45;
      const midX = (lx + rx) / 2;
      const midY = (ly + ry) / 2;
      for (let k = 0; k < 2; k++) {
        const cyc = (t * 0.85 + k * 0.5) % 1;
        fr.ellipse(midX, midY, (28 + cyc * 140) * s, (12 + cyc * 46) * s, {
          color: '#FCE6AF', w: 1.5 * s, a: (1 - cyc) * 0.32 * lockA,
        });
      }
      fr.line(lx, ly, rx, ry, { color: '#FFF0C2', w: 1.1 * s, a: 0.16 * lockA });
      // Standing-wave mechanical coupling sine ribbon transferring phase energy across the brass beam
      x.save();
      x.strokeStyle = rgba('#FFF4D0', 0.36 * lockA);
      x.lineWidth = 1.4 * s;
      x.beginPath();
      for (let wi = 0; wi <= 32; wi++) {
        const wf = wi / 32;
        const wx = lerp(-span, span, wf);
        const envW = Math.sin(wf * Math.PI);
        const wy = Math.sin(wf * Math.PI * 3 - t * 6.0) * 6.5 * s * envW * lockA;
        if (wi === 0) x.moveTo(wx, wy); else x.lineTo(wx, wy);
      }
      x.stroke();
      x.restore();
    }

    // 4. Left Pendulum (Warm Brass Amber)
    fr.circle(-span, 0, 5.5 * s, { fill: '#FFF4D2', stroke: '#B9843B', w: 1.8 * s });
    fr.line(-span, 0, lx, ly, { color: '#FCE2A2', w: 2.2 * s, a: 0.86 });
    const lGlow = x.createRadialGradient(lx, ly, 3 * s, lx, ly, 38 * s);
    lGlow.addColorStop(0, 'rgba(255, 245, 212, 0.92)');
    lGlow.addColorStop(0.35, 'rgba(251, 212, 124, 0.45)');
    lGlow.addColorStop(1, 'rgba(251, 212, 124, 0)');
    fr.circle(lx, ly, 38 * s, { fill: lGlow });
    fr.circle(lx, ly, 12.5 * s, { fill: '#FBD47C', stroke: '#FFF7DF', w: 1.8 * s });
    fr.circle(lx - 3.5 * s, ly - 3.5 * s, 3.6 * s, { fill: '#FFFFFF', a: 0.85 });

    // 5. Right Pendulum (Cool Ice Cyan)
    fr.circle(span, 0, 5.5 * s, { fill: '#E8F7FF', stroke: '#4A96C4', w: 1.8 * s });
    fr.line(span, 0, rx, ry, { color: '#A8E0FF', w: 2.2 * s, a: 0.86 });
    const rGlow = x.createRadialGradient(rx, ry, 3 * s, rx, ry, 38 * s);
    rGlow.addColorStop(0, 'rgba(232, 248, 255, 0.92)');
    rGlow.addColorStop(0.35, 'rgba(123, 200, 242, 0.45)');
    rGlow.addColorStop(1, 'rgba(123, 200, 242, 0)');
    fr.circle(rx, ry, 38 * s, { fill: rGlow });
    fr.circle(rx, ry, 12.5 * s, { fill: '#7BC8F2', stroke: '#E8F7FF', w: 1.8 * s });
    fr.circle(rx - 3.5 * s, ry - 3.5 * s, 3.6 * s, { fill: '#FFFFFF', a: 0.85 });

    if (showCaption) {
      fr.text("HUYGENS' SYNCHRONIZATION · 1665", 0, -28 * s, {
        font: 'mono', size: 15 * s, color: '#E4EFFC', a: 0.82, track: 2.8,
      });
    }
  });
}

// =========================================================================
// OVERHEAD SWINGING MINI-PENDULUM ORBS (SYNC -> ASYNC -> RESYNC LEITMOTIF)
// =========================================================================

export function drawHeadFrequencyOrb(fr, cx, pivotY, angFn, t, {
  color = '#FBD47C', coreColor = '#FFF9E6', scale = 1, alpha = 0.95, rodLen = 42,
} = {}) {
  const x = fr.x;
  const s = scale;
  const L = rodLen * s;
  const ang = angFn(t);
  const bx = cx + Math.sin(ang) * L;
  const by = pivotY + Math.cos(ang) * L;

  // Faint horological swing arc & center equilibrium tick so left-right phase reads instantly
  fr.arc(cx, pivotY, L, Math.PI * 0.5 - 0.72, Math.PI * 0.5 + 0.72, {
    color, w: 1.1 * s, a: 0.22 * alpha,
  });
  fr.line(cx, pivotY + L - 5 * s, cx, pivotY + L + 5 * s, { color, w: 1.1 * s, a: 0.28 * alpha });

  // Swinging arc motion-trail ghosts behind the bob
  for (let step = 4; step >= 1; step--) {
    const pa = angFn(t - step * 0.036);
    const tx = cx + Math.sin(pa) * L;
    const ty = pivotY + Math.cos(pa) * L;
    fr.circle(tx, ty, (9.2 - step * 1.5) * s, { fill: color, a: (0.28 - step * 0.05) * alpha });
  }

  // Slender luminous pendulum rod + pivot jewel
  fr.line(cx, pivotY, bx, by, { color: coreColor, w: 1.7 * s, a: 0.78 * alpha });
  fr.circle(cx, pivotY, 3.0 * s, { fill: color, a: 0.90 * alpha, glow: 8, glowColor: color, glowA: 0.55 * alpha });

  // Soft dark contrast halo + feathered luminous aura so swinging bob pops cleanly over windows
  drawSoftEllipseGlow(x, bx, by, 38 * s, 38 * s, '#070D19', 0.34 * alpha, { midStop: 0.50 });
  drawSoftEllipseGlow(x, bx, by, 42 * s, 42 * s, color, 0.44 * alpha, { midStop: 0.42 });

  // Sculptural glowing glass pendulum bob + specular highlight
  fr.circle(bx, by, 11.4 * s, { fill: color, a: 0.96 * alpha, glow: 18, glowColor: color, glowA: 0.78 * alpha });
  fr.circle(bx, by, 7.0 * s, { fill: coreColor, a: 0.96 * alpha });
  fr.circle(bx - 3.2 * s, by - 3.2 * s, 2.5 * s, { fill: '#FFFFFF', a: 0.94 * alpha });

  return { x: cx, y: pivotY, bx, by };
}

export function drawOrbHarmonyArc(fr, p1, p2, t, { syncMix = 1, scale = 1, alpha = 0.80 } = {}) {
  if (syncMix < 0.10) return;
  const x = fr.x;
  const s = scale;
  const a = syncMix * alpha;

  // Delicate luminous Huygens coupling beam uniting the two pendulum pivots when in-phase
  x.save();
  const lg = x.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
  lg.addColorStop(0, rgba('#FBD47C', 0.82 * a));
  lg.addColorStop(0.5, rgba('#FFF8E4', 0.92 * a));
  lg.addColorStop(1, rgba('#7BC8F2', 0.82 * a));
  x.strokeStyle = lg;
  x.lineWidth = (2.0 + 1.0 * syncMix) * s;
  x.beginPath();
  x.moveTo(p1.x, p1.y);
  x.lineTo(p2.x, p2.y);
  x.stroke();

  // Subtle standing-wave coupling shimmer along the beam
  x.strokeStyle = rgba('#FFF6D8', 0.48 * a);
  x.lineWidth = 1.1 * s;
  x.beginPath();
  for (let i = 0; i <= 24; i++) {
    const f = i / 24;
    const wx = lerp(p1.x, p2.x, f);
    const wy = lerp(p1.y, p2.y, f) + Math.sin(f * Math.PI * 3 - t * 5.0) * 3.0 * s * Math.sin(f * Math.PI);
    if (i === 0) x.moveTo(wx, wy);
    else x.lineTo(wx, wy);
  }
  x.stroke();
  x.restore();

  // Subtle resonance shimmer at midpoint
  if (syncMix > 0.65) {
    const midX = (p1.x + p2.x) * 0.5;
    const midY = (p1.y + p2.y) * 0.5;
    const pulse = 0.55 + 0.45 * Math.sin(t * 3.0);
    drawSoftEllipseGlow(x, midX, midY, 28 * s, 9 * s, '#FFF4D0', 0.36 * a * pulse, { midStop: 0.45 });
  }
}

// Subtle rainy-night breath mist curling upward from paused/waiting characters
