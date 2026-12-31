// Smliences/video-style-kit v3.9.0 — Soul Figure 2-Bone IK Rig & Motion Primitives
import { clamp, lerp, smooth } from '../../core/math.js';

export function easeInCubic(x) {
  const t = clamp(x, 0, 1);
  return t * t * t;
}

export function springDecay(t, freq = 9, damp = 5) {
  if (t <= 0) return 0;
  return Math.exp(-damp * t) * Math.sin(freq * t);
}

/**
 * Analytical 2-bone IK solver with guaranteed natural knee/elbow bend direction.
 * @param {number} rx Root X
 * @param {number} ry Root Y
 * @param {number} tx Target X
 * @param {number} ty Target Y
 * @param {number} L1 Upper bone length
 * @param {number} L2 Lower bone length
 * @param {number} bendSign +1 or -1 joint bend side
 */
export function solveTwoBoneIK(rx, ry, tx, ty, L1, L2, bendSign) {
  const dx = tx - rx;
  const dy = ty - ry;
  const rawD = Math.hypot(dx, dy);
  const minD = Math.abs(L1 - L2) + 0.5;
  const maxD = L1 + L2 - 0.5;
  const d = clamp(rawD, minD, maxD);
  const baseA = Math.atan2(dy, dx);
  const cosA = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1);
  const offsetA = Math.acos(cosA);
  const jointA = baseA + bendSign * offsetA;
  const jx = rx + Math.cos(jointA) * L1;
  const jy = ry + Math.sin(jointA) * L1;
  const ex = rawD > maxD ? rx + Math.cos(baseA) * maxD : tx;
  const ey = rawD > maxD ? ry + Math.sin(baseA) * maxD : ty;
  return { jx, jy, ex, ey };
}

/**
 * Tapered two-segment rounded limb stroke (upper + slimmer lower segment).
 */
export function drawTaperedLimb(ctx, rx, ry, jx, jy, ex, ey, wRoot, wMid, wEnd, gradOrColor) {
  ctx.save();
  ctx.strokeStyle = gradOrColor;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.lineWidth = (wRoot + wMid) * 0.5;
  ctx.beginPath();
  ctx.moveTo(rx, ry);
  ctx.lineTo(jx, jy);
  ctx.stroke();

  ctx.lineWidth = (wMid + wEnd) * 0.5;
  ctx.beginPath();
  ctx.moveTo(jx, jy);
  ctx.lineTo(ex, ey);
  ctx.stroke();
  ctx.restore();
}

/**
 * Expressive soul eyes with 2.5D spherical head yaw/pitch projection and deterministic blinking.
 */
export function drawSoulEyes(ctx, hx, hy, headR, yaw, pitch, mood, t) {
  const cycle = (t + 0.9) % 3.7;
  let blinkScale = 1.0;
  if (cycle > 3.55) {
    const bp = (cycle - 3.55) / 0.15;
    blinkScale = Math.abs(Math.cos(bp * Math.PI));
  }
  if (mood === 'closed') blinkScale = 0.08;

  const shiftX = yaw * headR * 0.44;
  const shiftY = pitch * headR * 0.30;
  const baseSep = headR * 0.25 * (1 - Math.abs(yaw) * 0.24);
  const eyeRx = headR * 0.072;
  const eyeRy = headR * 0.145 * Math.max(0.10, blinkScale);

  ctx.save();
  ctx.fillStyle = 'rgba(18, 24, 35, 0.84)';
  ctx.strokeStyle = 'rgba(18, 24, 35, 0.84)';
  ctx.lineCap = 'round';

  const eyes = [
    { x: hx + shiftX - baseSep, depthScale: 1 - Math.max(0, yaw) * 0.22 },
    { x: hx + shiftX + baseSep, depthScale: 1 - Math.max(0, -yaw) * 0.22 },
  ];

  for (let i = 0; i < eyes.length; i++) {
    const e = eyes[i];
    if (Math.abs(e.x - hx) > headR * 0.78) continue;
    const ey = hy + shiftY + headR * 0.06;
    if (mood === 'closed' || blinkScale < 0.18) {
      ctx.lineWidth = Math.max(1.5, headR * 0.06);
      ctx.beginPath();
      ctx.arc(e.x, ey, eyeRx * 1.35 * e.depthScale, 0.15 * Math.PI, 0.85 * Math.PI);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.ellipse(e.x, ey, eyeRx * e.depthScale, eyeRy, yaw * 0.08, 0, Math.PI * 2);
      ctx.fill();
      if (headR > 16) {
        ctx.fillStyle = 'rgba(235, 246, 255, 0.52)';
        ctx.beginPath();
        ctx.arc(e.x - eyeRx * 0.22, ey - eyeRy * 0.36, Math.max(0.8, headR * 0.025), 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = 'rgba(18, 24, 35, 0.84)';
      }
    }
  }
  ctx.restore();
}

/**
 * Pure math humanoid rig geometry solver (zero DOM dependency, safe in Node tests).
 */
export function computeRigGeometry(rig, t) {
  const s = rig.scale;
  const breath = Math.sin(t * 2.5) * 1.8 * s;
  const lean = rig.lean || 0;
  const torsoLen = 58 * s;
  const headR = 26.5 * s;
  const thighL = 36 * s;
  const shinL = 36 * s;
  const upperArmL = 29 * s;
  const foreArmL = 27 * s;

  const hipX = rig.hipX;
  const hipY = rig.hipY + breath * 0.5;
  const shX = hipX + Math.sin(lean) * torsoLen;
  const shY = hipY - Math.cos(lean) * torsoLen;
  const headX = shX + Math.sin(lean + (rig.headTilt || 0) * 0.35) * (headR * 1.24);
  const headY = shY - Math.cos(lean + (rig.headTilt || 0) * 0.35) * (headR * 1.24) + breath * 0.5;

  const f = rig.facing >= 0 ? 1 : -1;
  const kneeBend = -f;
  const elbowBendL = rig.elbowBendL !== undefined ? rig.elbowBendL : f;
  const elbowBendR = rig.elbowBendR !== undefined ? rig.elbowBendR : f;

  const lHipX = hipX - f * 5 * s;
  const rHipX = hipX + f * 5 * s;
  const lShX = shX - f * 7 * s;
  const rShX = shX + f * 7 * s;
  const shArmY = shY + 8 * s;

  const lLeg = solveTwoBoneIK(lHipX, hipY, rig.lFoot[0], rig.lFoot[1], thighL, shinL, kneeBend);
  const rLeg = solveTwoBoneIK(rHipX, hipY, rig.rFoot[0], rig.rFoot[1], thighL, shinL, kneeBend);
  const lArm = solveTwoBoneIK(lShX, shArmY, rig.lHand[0], rig.lHand[1], upperArmL, foreArmL, elbowBendL);
  const rArm = solveTwoBoneIK(rShX, shArmY, rig.rHand[0], rig.rHand[1], upperArmL, foreArmL, elbowBendR);

  return {
    s, f, lean, torsoLen, headR,
    hipX, hipY, shX, shY, headX, headY,
    lHipX, rHipX, lShX, rShX, shArmY,
    lLeg, rLeg, lArm, rArm,
  };
}

/**
 * Volumetric frosted-soul protagonist renderer with camera-locked offscreen head/torso bloom.
 */
export function drawSoulCharacter(ctx, bloomCtx, bloomSX, bloomSY, rig, t, options) {
  const opts = options || {};
  const g = computeRigGeometry(rig, t);
  const s = g.s;
  const isMirror = !!opts.isMirror;

  if (bloomCtx && !isMirror) {
    bloomCtx.save();
    bloomCtx.scale(bloomSX, bloomSY);
    if (opts.cam) {
      bloomCtx.translate(opts.cam.W * 0.5, opts.cam.H * 0.5);
      bloomCtx.scale(opts.cam.zoom, opts.cam.zoom);
      bloomCtx.translate(-opts.cam.cx, -opts.cam.cy);
    }
    const haloR = g.headR * 4.2;
    const hg = bloomCtx.createRadialGradient(g.headX, g.headY, g.headR * 0.2, g.headX, g.headY, haloR);
    hg.addColorStop(0, 'rgba(242, 250, 255, 0.88)');
    hg.addColorStop(0.32, 'rgba(196, 218, 242, 0.36)');
    hg.addColorStop(0.70, 'rgba(130, 158, 194, 0.08)');
    hg.addColorStop(1, 'rgba(130, 158, 194, 0)');
    bloomCtx.fillStyle = hg;
    bloomCtx.beginPath();
    bloomCtx.arc(g.headX, g.headY, haloR, 0, Math.PI * 2);
    bloomCtx.fill();

    const tg = bloomCtx.createRadialGradient(g.shX, (g.shY + g.hipY) * 0.5, 4, g.shX, (g.shY + g.hipY) * 0.5, g.torsoLen * 1.45);
    tg.addColorStop(0, 'rgba(205, 220, 238, 0.34)');
    tg.addColorStop(1, 'rgba(140, 165, 198, 0)');
    bloomCtx.fillStyle = tg;
    bloomCtx.beginPath();
    bloomCtx.arc(g.shX, (g.shY + g.hipY) * 0.5, g.torsoLen * 1.45, 0, Math.PI * 2);
    bloomCtx.fill();

    if (rig.chestGlow > 0.01) {
      const cr = rig.chestGlowRGB || [248, 194, 120];
      const cx = lerp(g.shX, g.hipX, 0.38);
      const cy = lerp(g.shY, g.hipY, 0.38);
      const cg = bloomCtx.createRadialGradient(cx, cy, 2, cx, cy, 62 * s);
      cg.addColorStop(0, `rgba(${cr[0]},${cr[1]},${cr[2]},${(0.95 * rig.chestGlow).toFixed(3)})`);
      cg.addColorStop(1, `rgba(${cr[0]},${cr[1]},${cr[2]},0)`);
      bloomCtx.fillStyle = cg;
      bloomCtx.beginPath();
      bloomCtx.arc(cx, cy, 62 * s, 0, Math.PI * 2);
      bloomCtx.fill();
    }
    bloomCtx.restore();
  }

  ctx.save();
  if (isMirror) {
    ctx.globalAlpha = opts.alpha !== undefined ? opts.alpha : 0.22;
  }

  if (!isMirror) {
    ctx.shadowColor = 'rgba(214, 232, 252, 0.55)';
    ctx.shadowBlur = 10 * s;
  }

  const farLegGrad = ctx.createLinearGradient(g.hipX, g.hipY, g.hipX, g.hipY + 72 * s);
  farLegGrad.addColorStop(0, '#8d99a8');
  farLegGrad.addColorStop(1, '#586372');

  const nearLegGrad = ctx.createLinearGradient(g.hipX, g.hipY, g.hipX, g.hipY + 72 * s);
  nearLegGrad.addColorStop(0, '#b9c5d3');
  nearLegGrad.addColorStop(1, '#798596');

  const farArmGrad = ctx.createLinearGradient(g.shX, g.shY, g.shX, g.hipY + 25 * s);
  farArmGrad.addColorStop(0, '#a8b6c7');
  farArmGrad.addColorStop(1, '#748192');

  const nearArmGrad = ctx.createLinearGradient(g.shX, g.shY, g.shX, g.hipY + 25 * s);
  nearArmGrad.addColorStop(0, '#d7e2ee');
  nearArmGrad.addColorStop(1, '#98a6b8');

  drawTaperedLimb(ctx, g.lHipX, g.hipY, g.lLeg.jx, g.lLeg.jy, g.lLeg.ex, g.lLeg.ey, 13.5 * s, 10.5 * s, 8.2 * s, farLegGrad);
  drawTaperedLimb(ctx, g.lShX, g.shArmY, g.lArm.jx, g.lArm.jy, g.lArm.ex, g.lArm.ey, 10.5 * s, 8.6 * s, 7.2 * s, farArmGrad);

  ctx.save();
  ctx.translate(g.hipX, g.hipY);
  ctx.rotate(g.lean);
  const bodyGrad = ctx.createLinearGradient(0, -g.torsoLen - 6 * s, 0, 8 * s);
  bodyGrad.addColorStop(0, '#e3ecf5');
  bodyGrad.addColorStop(0.45, '#bcc8d6');
  bodyGrad.addColorStop(1, '#8c99aa');

  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-14.5 * s, -g.torsoLen + 8 * s);
  ctx.bezierCurveTo(-15.5 * s, -g.torsoLen - 6 * s, 15.5 * s, -g.torsoLen - 6 * s, 14.5 * s, -g.torsoLen + 8 * s);
  ctx.bezierCurveTo(15.5 * s, -g.torsoLen * 0.4, 14 * s, -4 * s, 11.5 * s, 5 * s);
  ctx.quadraticCurveTo(0, 12 * s, -11.5 * s, 5 * s);
  ctx.bezierCurveTo(-14 * s, -4 * s, -15.5 * s, -g.torsoLen * 0.4, -14.5 * s, -g.torsoLen + 8 * s);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(246, 251, 255, 0.45)';
  ctx.lineWidth = 1.6 * s;
  ctx.stroke();

  if (rig.chestGlow > 0.01 && !isMirror) {
    const cr = rig.chestGlowRGB || [248, 194, 120];
    const eg = ctx.createRadialGradient(0, -g.torsoLen * 0.62, 1, 0, -g.torsoLen * 0.62, 19 * s);
    eg.addColorStop(0, `rgba(255, 244, 214, ${(0.95 * rig.chestGlow).toFixed(3)})`);
    eg.addColorStop(0.45, `rgba(${cr[0]},${cr[1]},${cr[2]},${(0.55 * rig.chestGlow).toFixed(3)})`);
    eg.addColorStop(1, `rgba(${cr[0]},${cr[1]},${cr[2]},0)`);
    ctx.fillStyle = eg;
    ctx.beginPath();
    ctx.arc(0, -g.torsoLen * 0.62, 19 * s, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  drawTaperedLimb(ctx, g.rHipX, g.hipY, g.rLeg.jx, g.rLeg.jy, g.rLeg.ex, g.rLeg.ey, 13.5 * s, 10.5 * s, 8.2 * s, nearLegGrad);
  drawTaperedLimb(ctx, g.rShX, g.shArmY, g.rArm.jx, g.rArm.jy, g.rArm.ex, g.rArm.ey, 10.5 * s, 8.6 * s, 7.2 * s, nearArmGrad);

  ctx.save();
  ctx.translate(g.headX, g.headY);
  ctx.rotate(rig.headTilt || 0);
  const headGrad = ctx.createRadialGradient(-g.headR * 0.22, -g.headR * 0.28, g.headR * 0.1, 0, g.headR * 0.12, g.headR * 1.08);
  headGrad.addColorStop(0, '#ffffff');
  headGrad.addColorStop(0.58, '#edf4fc');
  headGrad.addColorStop(0.88, '#cdd9e8');
  headGrad.addColorStop(1, '#aebcd0');

  ctx.shadowColor = 'rgba(232, 244, 255, 0.85)';
  ctx.shadowBlur = isMirror ? 4 : 22 * s;
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.arc(0, 0, g.headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;

  if (!isMirror) {
    drawSoulEyes(ctx, 0, 0, g.headR, rig.yaw || 0, rig.pitch || 0, rig.mood || 'calm', t);
  }
  ctx.restore();

  ctx.restore();
  return g;
}

/**
 * Unlit cool-slate shadow counterpart character sharing the same 2-bone IK rig.
 */
export function drawShadowCharacter(ctx, rig, t, options) {
  const opts = options || {};
  const g = computeRigGeometry(rig, t);
  const s = g.s;

  ctx.save();
  if (opts.alpha !== undefined) ctx.globalAlpha = opts.alpha;

  const farLimb = '#1c2330';
  const nearLimb = '#2d3748';
  const bodyGrad = ctx.createLinearGradient(g.hipX, g.hipY - g.torsoLen, g.hipX, g.hipY + 8 * s);
  bodyGrad.addColorStop(0, '#3e4a5e');
  bodyGrad.addColorStop(1, '#202735');

  drawTaperedLimb(ctx, g.lHipX, g.hipY, g.lLeg.jx, g.lLeg.jy, g.lLeg.ex, g.lLeg.ey, 13.5 * s, 10.5 * s, 8.2 * s, farLimb);
  drawTaperedLimb(ctx, g.lShX, g.shArmY, g.lArm.jx, g.lArm.jy, g.lArm.ex, g.lArm.ey, 10.5 * s, 8.6 * s, 7.2 * s, farLimb);

  ctx.save();
  ctx.translate(g.hipX, g.hipY);
  ctx.rotate(g.lean);
  ctx.fillStyle = bodyGrad;
  ctx.beginPath();
  ctx.moveTo(-14.5 * s, -g.torsoLen + 8 * s);
  ctx.bezierCurveTo(-15.5 * s, -g.torsoLen - 6 * s, 15.5 * s, -g.torsoLen - 6 * s, 14.5 * s, -g.torsoLen + 8 * s);
  ctx.bezierCurveTo(15.5 * s, -g.torsoLen * 0.4, 14 * s, -4 * s, 11.5 * s, 5 * s);
  ctx.quadraticCurveTo(0, 12 * s, -11.5 * s, 5 * s);
  ctx.bezierCurveTo(-14 * s, -4 * s, -15.5 * s, -g.torsoLen * 0.4, -14.5 * s, -g.torsoLen + 8 * s);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(130, 152, 184, 0.28)';
  ctx.lineWidth = 1.3 * s;
  ctx.stroke();
  ctx.restore();

  drawTaperedLimb(ctx, g.rHipX, g.hipY, g.rLeg.jx, g.rLeg.jy, g.rLeg.ex, g.rLeg.ey, 13.5 * s, 10.5 * s, 8.2 * s, nearLimb);
  drawTaperedLimb(ctx, g.rShX, g.shArmY, g.rArm.jx, g.rArm.jy, g.rArm.ex, g.rArm.ey, 10.5 * s, 8.6 * s, 7.2 * s, nearLimb);

  ctx.save();
  ctx.translate(g.headX, g.headY);
  ctx.rotate(rig.headTilt || 0);
  const hg = ctx.createRadialGradient(g.headR * 0.25 * g.f, -g.headR * 0.15, 2, 0, 0, g.headR * 1.1);
  hg.addColorStop(0, '#5a6880');
  hg.addColorStop(0.55, '#394458');
  hg.addColorStop(1, '#202735');
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.arc(0, 0, g.headR, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(155, 178, 210, 0.25)';
  ctx.lineWidth = 1.2 * s;
  ctx.stroke();

  if (opts.crimsonEyes) {
    const ex = g.f * g.headR * 0.34;
    ctx.fillStyle = 'rgba(255, 90, 122, 0.85)';
    ctx.beginPath();
    ctx.ellipse(ex - g.headR * 0.14, 0, g.headR * 0.08, g.headR * 0.045, 0, 0, Math.PI * 2);
    ctx.ellipse(ex + g.headR * 0.14, 0, g.headR * 0.08, g.headR * 0.045, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.restore();
  return g;
}

/**
 * Shadow counterpart with subtle directional warm/cool rim bounce light.
 */
export function drawStoryGuest(ctx, rig, time, alpha = 1, zoom = 1, warmth = 0) {
  ctx.save();
  ctx.shadowOffsetX = rig.facing * rig.scale * zoom * 0.95;
  ctx.shadowBlur = rig.scale * zoom * 2.4;
  ctx.shadowColor = `rgba(${164 + 91 * warmth},${196 - 5 * warmth},${227 - 120 * warmth},${0.31 + 0.19 * warmth})`;
  const geometry = drawShadowCharacter(ctx, rig, time, { alpha });
  ctx.restore();
  return geometry;
}

/**
 * Ground-locked bipedal walk/step solver with realistic hip arc.
 */
export function storySteps(fromX, toX, ground, scale, progress, cycles = 1) {
  const cycle = Math.min(Math.floor(progress * cycles), cycles - 1);
  const phase = (progress * cycles - cycle) * 2;
  const distance = (toX - fromX) / cycles;
  const hipX = lerp(fromX, toX, progress);
  const foot = (side) => {
    const move = smooth(phase - (side * distance > 0 ? 1 : 0));
    return [fromX + (cycle + move) * distance + side * 14 * scale, ground - Math.sin(move * Math.PI) * 13 * scale];
  };
  const lFoot = foot(-1);
  const rFoot = foot(1);
  const reach = Math.max(Math.abs(hipX - lFoot[0]), Math.abs(hipX - rFoot[0])) / scale + 5;
  const height = Math.min(68, Math.sqrt(Math.max(0, 70 * 70 - reach * reach)));
  return { hipX, hipY: ground - height * scale, lFoot, rFoot, scale };
}

/**
 * Smoothly settles a walking stance into a tall poised standing posture with grounded feet.
 */
export function settleStoryStance(steps, ground, progress, rightOffset = 11) {
  steps.hipY = lerp(steps.hipY, ground - 72.4 * steps.scale, progress);
  steps.lFoot[0] = lerp(steps.lFoot[0], steps.hipX - 11 * steps.scale, progress);
  steps.rFoot[0] = lerp(steps.rFoot[0], steps.hipX + rightOffset * steps.scale, progress);
  steps.lFoot[1] = lerp(steps.lFoot[1], ground, progress);
  steps.rFoot[1] = lerp(steps.rFoot[1], ground, progress);
  return steps;
}

/**
 * Connects slight IK ankle extension to ground contact point during tall settled stances.
 */
export function drawPlantedHeels(ctx, hero, rig) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineWidth = 9.35 * rig.scale;
  for (const [leg, foot, shade] of [[hero.lLeg, rig.lFoot, '#586372'], [hero.rLeg, rig.rFoot, '#798596']]) {
    if (leg.ey >= foot[1]) continue;
    ctx.strokeStyle = shade;
    ctx.beginPath();
    ctx.moveTo(leg.ex, leg.ey);
    ctx.lineTo(foot[0], foot[1]);
    ctx.stroke();
  }
  ctx.restore();
}
