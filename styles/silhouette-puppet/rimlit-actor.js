/**
 * video-style-kit v3.1 — styles/silhouette-puppet/rimlit-actor.js
 * Warm lamp rim-lit silhouette character, overhead hand, 2D glowing-crease paper airplane, and 4-stage fold.
 */
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const prog = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a), 0, 1);
export const easeOutCubic = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
export const easeInOutCubic = t => { t = clamp(t, 0, 1); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
export const easeOutQuint = t => 1 - Math.pow(1 - clamp(t, 0, 1), 5);
export const easeOutBack = t => { const c1 = 1.70158, c3 = c1 + 1; const x = clamp(t, 0, 1); return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
export const easeInOutSine = t => -(Math.cos(Math.PI * clamp(t, 0, 1)) - 1) / 2;


export function drawOverheadHand(ctx, x, y, scale = 1, angle = 0, alpha = 1) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);

  // Soft contact shadow on paper/desk
  ctx.save();
  ctx.translate(10, 14);
  ctx.filter = 'blur(12px)';
  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
  ctx.beginPath();
  ctx.ellipse(0, -35, 58, 92, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Hand silhouette + subtle warm rim highlight
  const hg = ctx.createLinearGradient(-55, -120, 55, 160);
  hg.addColorStop(0, '#1c1714');
  hg.addColorStop(0.5, '#100d0b');
  hg.addColorStop(1, '#080706');
  ctx.fillStyle = hg;
  ctx.strokeStyle = 'rgba(255, 212, 148, 0.24)';
  ctx.lineWidth = 1.6;

  ctx.beginPath();
  ctx.moveTo(-26, 250);
  ctx.lineTo(-33, 48);
  ctx.quadraticCurveTo(-48, 22, -48, -14);
  // Thumb
  ctx.quadraticCurveTo(-78, -30, -72, -52);
  ctx.quadraticCurveTo(-65, -64, -49, -48);
  ctx.lineTo(-35, -34);
  // Index
  ctx.lineTo(-37, -110);
  ctx.quadraticCurveTo(-37, -124, -25, -124);
  ctx.quadraticCurveTo(-14, -124, -14, -108);
  ctx.lineTo(-12, -44);
  // Middle
  ctx.lineTo(-9, -124);
  ctx.quadraticCurveTo(-9, -138, 3, -138);
  ctx.quadraticCurveTo(14, -138, 14, -122);
  ctx.lineTo(14, -44);
  // Ring
  ctx.lineTo(19, -116);
  ctx.quadraticCurveTo(19, -129, 31, -127);
  ctx.quadraticCurveTo(41, -125, 39, -109);
  ctx.lineTo(36, -36);
  // Pinky
  ctx.lineTo(44, -88);
  ctx.quadraticCurveTo(47, -100, 57, -96);
  ctx.quadraticCurveTo(64, -92, 60, -76);
  ctx.lineTo(50, 12);
  ctx.quadraticCurveTo(46, 44, 34, 60);
  ctx.lineTo(36, 250);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.restore();
}

export function drawPaperPlane2D(ctx, cx, cy, scale = 1, angle = 0, opts = {}) {
  const { glow = 1, flipX = -1, bank = 0 } = opts;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.scale(scale * flipX, scale * (1 - Math.abs(bank) * 0.16));

  // Soft golden rim aura around the paper without tinting or darkening the ivory paper itself!
  if (glow > 0.02) {
    ctx.shadowColor = `rgba(255, 206, 98, ${0.78 * glow})`;
    ctx.shadowBlur = 18 * glow;
  }
  // Upper lit wing — exact #fdf8ee warm ivory matching the flat & folding sheet
  ctx.fillStyle = '#fdf8ee';
  ctx.beginPath(); ctx.moveTo(118, 0); ctx.lineTo(-102, -40 + bank * 10); ctx.lineTo(-80, -4); ctx.closePath(); ctx.fill();
  ctx.shadowBlur = 0;
  // Inner valley fold — clean light cream shadow (zero muddy brown!)
  ctx.fillStyle = '#efe6d6';
  ctx.beginPath(); ctx.moveTo(118, 0); ctx.lineTo(-80, -4); ctx.lineTo(-68, 22); ctx.closePath(); ctx.fill();
  // Keel shadow crease
  ctx.fillStyle = '#d9ceba';
  ctx.beginPath(); ctx.moveTo(118, 0); ctx.lineTo(-68, 22); ctx.lineTo(-74, 6); ctx.closePath(); ctx.fill();
  // Lower far wing — matching warm ivory
  ctx.fillStyle = '#f6efe2';
  ctx.beginPath(); ctx.moveTo(118, 0); ctx.lineTo(-74, 6); ctx.lineTo(-98, 32 + bank * 8); ctx.closePath(); ctx.fill();
  // Radiant glowing GOLDEN CREASES staying unmistakably vivid after folding (exact continuation of the 7 golden creases!)
  ctx.save();
  ctx.lineCap = 'round';
  const drawCreasePaths = () => {
    ctx.beginPath();
    ctx.moveTo(118, 0); ctx.lineTo(-102, -40 + bank * 10); // Upper wing leading fold
    ctx.moveTo(118, 0); ctx.lineTo(-92, -22 + bank * 6);   // Upper wing mid crease
    ctx.moveTo(118, 0); ctx.lineTo(-80, -4);               // Center spine crease
    ctx.moveTo(118, 0); ctx.lineTo(-74, 6);                // Inner keel crease
    ctx.moveTo(118, 0); ctx.lineTo(-98, 32 + bank * 8);    // Lower wing crease
    ctx.stroke();
  };
  ctx.shadowColor = `rgba(255, 190, 42, ${0.98 * glow})`;
  ctx.shadowBlur = 14 * glow;
  ctx.strokeStyle = `rgba(255, 184, 38, ${0.96 * glow})`;
  ctx.lineWidth = 4.2;
  drawCreasePaths();
  // Luminous warm-gold core highlight so creases gleam crisply even at smaller scales
  ctx.shadowBlur = 0;
  ctx.strokeStyle = `rgba(255, 240, 176, ${0.92 * glow})`;
  ctx.lineWidth = 1.5;
  drawCreasePaths();
  ctx.restore();
  ctx.restore();
}

export function drawRimLitCharacter(ctx, mode, p, x, y) {
  ctx.save();
  ctx.translate(x, y);

  // Soft floor contact shadow
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.filter = 'blur(8px)';
  ctx.beginPath(); ctx.ellipse(0, 4, mode === 'seated' ? 62 : 42, 10, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  const bodyGrad = ctx.createLinearGradient(-48, -220, 42, 0);
  bodyGrad.addColorStop(0, '#261e1a');
  bodyGrad.addColorStop(0.35, '#131116');
  bodyGrad.addColorStop(1, '#09090d');
  const drawRimOutline = () => {
    // Directional warm lamp rim-light ONLY on lamp-facing left contour (soft studio film lighting!)
    ctx.save();
    ctx.fillStyle = bodyGrad;
    ctx.shadowColor = 'rgba(255, 206, 118, 0.62)';
    ctx.shadowOffsetX = -2.2;
    ctx.shadowOffsetY = 0;
    ctx.shadowBlur = 4.5;
    ctx.fill();
    ctx.restore();
  };

  if (mode === 'seated') {
    const breathe = Math.sin(p * Math.PI * 4) * 2.5;
    ctx.fillStyle = '#111014';

    // Graceful seated body silhouette (smooth back, flowing hoodie/coat, tucked knees)
    ctx.beginPath();
    ctx.moveTo(-12, -130 + breathe);
    ctx.bezierCurveTo(20, -124 + breathe, 36, -78, 34, -18);
    ctx.quadraticCurveTo(38, 4, 18, 6);
    ctx.lineTo(-46, 6);
    ctx.bezierCurveTo(-66, 4, -64, -22, -40, -32);
    ctx.quadraticCurveTo(-18, -38, -22, -78 + breathe);
    ctx.quadraticCurveTo(-24, -112 + breathe, -12, -130 + breathe);
    ctx.closePath();
    ctx.fill(); drawRimOutline();

    // Head + neck + neat low hair bun
    ctx.beginPath(); ctx.arc(-4, -152 + breathe, 21, 0, Math.PI * 2); ctx.fill(); drawRimOutline();
    ctx.beginPath(); ctx.arc(20, -155 + breathe, 10, 0, Math.PI * 2); ctx.fill();

    // Gentle folding arms reaching forward
    const foldWave = Math.sin(p * Math.PI * 3.5) * 5;
    ctx.beginPath();
    ctx.moveTo(-14, -108 + breathe);
    ctx.quadraticCurveTo(-48, -86, -80, -96 + foldWave);
    ctx.quadraticCurveTo(-86, -90 + foldWave, -76, -82 + foldWave);
    ctx.quadraticCurveTo(-44, -70, -10, -86 + breathe);
    ctx.closePath();
    ctx.fill(); drawRimOutline();

    ctx.restore();
    return { handX: x - 86, handY: y - 96 + foldWave };
  } else {
    // Standing -> anticipation pullback -> whip launch -> follow-through
    const rise = easeOutCubic(prog(p, 0, 0.34));
    const raise = easeInOutCubic(prog(p, 0.28, 0.62));
    const pullBack = easeInOutSine(prog(p, 0.56, 0.68));
    const throwP = easeOutQuint(prog(p, 0.68, 0.96));

    const hipY = lerp(-86, -132, rise);
    const shY = lerp(-178, -246, rise);
    const headY = shY - 30;
    const leanX = lerp(-12, 2, rise) + pullBack * 8 - throwP * 18;

    ctx.fillStyle = '#111014';

    // Sculpted legs (softly tailored tapered trousers with natural stance)
    const drawLeg = (hipOx, kneeX, kneeY, footX) => {
      ctx.beginPath();
      ctx.moveTo(leanX + hipOx - 11, hipY - 4);
      ctx.quadraticCurveTo(kneeX - 10, kneeY, footX - 7, 0);
      ctx.lineTo(footX + 9, 0);
      ctx.quadraticCurveTo(kneeX + 11, kneeY, leanX + hipOx + 12, hipY - 4);
      ctx.closePath();
      ctx.fill(); drawRimOutline();
    };
    drawLeg(7, leanX + lerp(20, 14, rise) + throwP * 9, lerp(-42, -62, rise), 22 + throwP * 13);
    drawLeg(-7, leanX - lerp(22, 9, rise) - throwP * 7, lerp(-46, -64, rise), -16 - throwP * 11);

    // Sculpted cozy oversized coat / sweater torso silhouette (matches seated softness!)
    ctx.beginPath();
    ctx.moveTo(leanX - 23, shY + 6);
    ctx.bezierCurveTo(leanX - 12, shY - 8, leanX + 14, shY - 6, leanX + 24, shY + 8);
    ctx.bezierCurveTo(leanX + 30, lerp(shY, hipY, 0.52), leanX + 26, hipY + 8, leanX + 22, hipY + 18);
    ctx.quadraticCurveTo(leanX + 2, hipY + 24, leanX - 22, hipY + 16);
    ctx.bezierCurveTo(leanX - 27, lerp(shY, hipY, 0.56), leanX - 26, shY + 28, leanX - 23, shY + 6);
    ctx.closePath();
    ctx.fill(); drawRimOutline();

    // Head + hair bun
    ctx.beginPath(); ctx.arc(leanX - 2, headY, 20, 0, Math.PI * 2); ctx.fill(); drawRimOutline();
    ctx.beginPath(); ctx.arc(leanX + 20, headY - 4, 9.5, 0, Math.PI * 2); ctx.fill();

    // Balance back arm
    ctx.strokeStyle = '#111014'; ctx.lineWidth = 12; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(leanX + 12, shY + 14);
    ctx.quadraticCurveTo(leanX + 24, shY + 42, leanX + 26 + throwP * 38, shY + 60 - throwP * 16);
    ctx.stroke();

    // Articulated sculpted throwing arm (natural bent elbow cock-back -> fluid follow-through release!)
    const armAng = lerp(-2.68, -1.68, raise) + pullBack * 0.26 - throwP * 1.08;
    const elbowBend = (1 - throwP) * 0.42;
    const shX = leanX - 8, shTopY = shY + 14;
    const elX = shX + Math.cos(armAng + elbowBend) * 44;
    const elY = shTopY + Math.sin(armAng + elbowBend) * 44;
    const handX = elX + Math.cos(armAng - elbowBend * 0.45) * 46;
    const handY = elY + Math.sin(armAng - elbowBend * 0.45) * 46;
    ctx.strokeStyle = '#111014'; ctx.lineWidth = 13; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(shX, shTopY);
    ctx.lineTo(elX, elY);
    ctx.lineTo(handX, handY);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255, 214, 132, 0.42)'; ctx.lineWidth = 1.8; ctx.stroke();

    ctx.restore();
    return { handX: x + handX, handY: y + handY };
  }
}

export function drawAnimatedFoldToPlane2D(ctx, cx, cy, w, h, foldP, angle = -0.06, glow = 1.0) {
  const f = clamp(foldP, 0, 1);
  if (f >= 0.96) {
    drawPaperPlane2D(ctx, cx - 6, cy, 0.56, angle - 0.04, { glow, flipX: -1 });
    return;
  }
  const p1 = easeInOutCubic(clamp(f / 0.34, 0, 1));           // 45° top corners fold in (house shape)
  const p2 = easeInOutCubic(clamp((f - 0.34) / 0.34, 0, 1));  // 22.5° sides fold in (sharp isosceles dart)
  const p3 = easeInOutCubic(clamp((f - 0.68) / 0.28, 0, 1));  // rotate horizontal + flare 3D wings

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(lerp(angle, -Math.PI * 0.52, p3));
  ctx.shadowColor = `rgba(255, 206, 98, ${0.65 * glow})`;
  ctx.shadowBlur = 14 + 10 * f;

  const hw = w * 0.5;
  const hh = h * 0.5;
  const nose = [0, -hh];
  const tailC = [0, hh];
  // Outer top corners fold inward during p1, then sides narrow sharply during p2
  const topEdgeX = lerp(hw, lerp(hw * 0.56, hw * 0.22, p2), p1);
  const topEdgeY = lerp(-hh, lerp(-hh * 0.22, -hh * 0.02, p2), p1);
  const botEdgeX = lerp(hw, hw * 0.44, p2);
  const keelX = lerp(hw * 0.32, hw * 0.16, p2);
  // Subtle wing pinch during p3 as it becomes a 3D dart
  const wingScaleX = lerp(1.0, 0.62, p3);

  // Main paper body polygon
  ctx.fillStyle = '#fdf8ee';
  ctx.strokeStyle = 'rgba(220, 175, 110, 0.75)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(nose[0], nose[1]);
  if (p1 < 0.98) {
    const cornerX = lerp(hw, 0, p1) * wingScaleX;
    const cornerY = lerp(-hh, -hh * 0.22, p1);
    ctx.lineTo(cornerX, cornerY);
  }
  ctx.lineTo(topEdgeX * wingScaleX, topEdgeY);
  ctx.lineTo(botEdgeX * wingScaleX, hh);
  ctx.lineTo(-botEdgeX * wingScaleX, hh);
  ctx.lineTo(-topEdgeX * wingScaleX, topEdgeY);
  if (p1 < 0.98) {
    const cornerX = lerp(hw, 0, p1) * wingScaleX;
    const cornerY = lerp(-hh, -hh * 0.22, p1);
    ctx.lineTo(-cornerX, cornerY);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Shaded right wing half for crisp 3D origami depth
  ctx.fillStyle = `rgba(218, 198, 168, ${lerp(0.18, 0.42, p3)})`;
  ctx.beginPath();
  ctx.moveTo(0, -hh);
  ctx.lineTo(topEdgeX * wingScaleX, topEdgeY);
  ctx.lineTo(botEdgeX * wingScaleX, hh);
  ctx.lineTo(0, hh);
  ctx.closePath();
  ctx.fill();

  // Folded inward corner flaps visible during p1 -> p2
  if (p1 > 0.05) {
    ctx.fillStyle = 'rgba(248, 236, 212, 0.92)';
    for (const sgn of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, -hh);
      ctx.lineTo(sgn * topEdgeX * wingScaleX, topEdgeY);
      ctx.lineTo(sgn * lerp(hw * 0.04, keelX * 0.5, p2) * wingScaleX, lerp(-hh * 0.22, hh * 0.72, p2));
      ctx.closePath();
      ctx.fill();
    }
  }

  // Radiant golden 7-crease lines staying etched throughout the fold!
  ctx.strokeStyle = `rgba(245, 178, 56, ${0.72 + 0.28 * glow})`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, -hh); ctx.lineTo(0, hh);
  for (const sgn of [-1, 1]) {
    ctx.moveTo(0, -hh); ctx.lineTo(sgn * keelX * wingScaleX, hh);
    ctx.moveTo(0, -hh); ctx.lineTo(sgn * botEdgeX * wingScaleX, hh);
    ctx.moveTo(0, -hh); ctx.lineTo(sgn * topEdgeX * wingScaleX, topEdgeY);
  }
  ctx.stroke();
  ctx.restore();
}
