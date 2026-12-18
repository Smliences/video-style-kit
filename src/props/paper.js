// Smliences/video-style-kit v2.1 — Prop: Continuous Origami Cotton Paper with 3D Crease Ridges
import { clamp, lerp, smooth, seg, drawTableReflection, getCachedPattern } from '../lighting/desk-env.js';

export function drawOrigamiPaper(ctx, S, time, {
  x = 515,
  y = 316,
  scale = 1.0,
  paperTex = null,
  showReflection = true,
  overrideState = null,
} = {}) {
  const dropFlat = overrideState?.dropFlat ?? seg(time, 0.6, 1.35);
  const foldIn = seg(time, 2.75, 4.05);
  const unfoldOut = overrideState?.unfoldOut ?? seg(time, 4.78, 5.55);
  const foldAmt = overrideState?.foldAmt ?? (foldIn * (1 - unfoldOut));
  const hasBeenFolded = overrideState?.hasBeenFolded ?? smooth((time - 2.9) / 0.6);

  ctx.save();
  ctx.translate(x * S, y * S);
  ctx.scale(scale, scale);

  if (showReflection) {
    drawTableReflection(ctx, 0, 82 * S, 76 * S, 20 * S, `rgba(255, 246, 226, ${0.09 * dropFlat})`);
  }

  const pressImpulse = overrideState ? 0 : Math.sin(clamp((time - 5.05) / 0.7, 0, 1) * Math.PI);
  let rot = overrideState?.rot ?? lerp(-0.34, -0.14, dropFlat);
  if (overrideState?.rot === undefined) {
    rot = lerp(rot, -0.22, foldAmt);
    rot += unfoldOut * (0.035 * seg(time, 6.2, 7.2) - 0.035 * seg(time, 7.2, 8.2));
  }
  const floatY = (1 - dropFlat) * (-18 + Math.sin(time * 2.2) * 3) * S;
  ctx.translate(0, floatY);
  ctx.rotate(rot);
  ctx.scale(1 + pressImpulse * 0.032, 1 - pressImpulse * 0.025);

  const baseW = lerp(68, 98, unfoldOut) * S;
  const baseH = lerp(lerp(64, 52, dropFlat), 72, unfoldOut) * S;

  const noseX = 0, noseY = lerp(-baseH * 0.93, -108 * S, foldAmt);
  const topLeftX = lerp(-baseW * 0.86, -18 * S, foldAmt), topLeftY = lerp(-baseH * 0.94, -48 * S, foldAmt);
  const topRightX = lerp(baseW * 0.88, 18 * S, foldAmt), topRightY = lerp(-baseH * 0.92, -48 * S, foldAmt);
  const wingLeftX = lerp(-baseW * 1.04, -116 * S, foldAmt), wingLeftY = lerp(baseH * 0.96, 58 * S, foldAmt);
  const wingRightX = lerp(baseW * 1.04, 116 * S, foldAmt), wingRightY = lerp(baseH * 0.98, 58 * S, foldAmt);
  const tailY = lerp(baseH * 0.97, 66 * S, foldAmt);
  const valleyX = lerp(0, 16 * S, foldAmt), valleyY = lerp(baseH * 0.96, 36 * S, foldAmt);

  ctx.save();
  ctx.shadowColor = `rgba(12, 8, 5, ${lerp(0.28, 0.38, dropFlat)})`;
  ctx.shadowBlur = lerp(24, 13, dropFlat) * S + foldAmt * 8 * S;
  ctx.shadowOffsetX = lerp(10, 4, dropFlat) * S + foldAmt * 4 * S;
  ctx.shadowOffsetY = lerp(34, 11, dropFlat) * S + foldAmt * 5 * S;
  const pg = ctx.createLinearGradient(-baseW, -baseH, baseW, baseH);
  pg.addColorStop(0, '#fffdf8'); pg.addColorStop(0.55, '#faf3e4'); pg.addColorStop(1, '#ede1ca');
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.moveTo(noseX, noseY); ctx.lineTo(topRightX, topRightY); ctx.lineTo(wingRightX, wingRightY);
  ctx.lineTo(0, tailY); ctx.lineTo(wingLeftX, wingLeftY); ctx.lineTo(topLeftX, topLeftY); ctx.closePath();
  ctx.fill();
  ctx.restore();

  if (paperTex) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(noseX, noseY); ctx.lineTo(topRightX, topRightY); ctx.lineTo(wingRightX, wingRightY);
    ctx.lineTo(0, tailY); ctx.lineTo(wingLeftX, wingLeftY); ctx.lineTo(topLeftX, topLeftY); ctx.closePath();
    ctx.clip();
    ctx.globalAlpha = 0.28;
    ctx.fillStyle = getCachedPattern(ctx, paperTex, 'repeat');
    ctx.fillRect(-130 * S, -120 * S, 260 * S, 240 * S);
    ctx.restore();
  }

  if (foldAmt > 0.02) {
    ctx.fillStyle = `rgba(255, 252, 244, ${0.88 * foldAmt})`;
    ctx.beginPath(); ctx.moveTo(noseX, noseY); ctx.lineTo(wingLeftX, wingLeftY); ctx.lineTo(-valleyX, valleyY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgba(222, 200, 168, ${0.90 * foldAmt})`;
    ctx.beginPath(); ctx.moveTo(noseX, noseY); ctx.lineTo(wingRightX, wingRightY); ctx.lineTo(valleyX, valleyY); ctx.closePath(); ctx.fill();
    const kg = ctx.createLinearGradient(-valleyX, valleyY, valleyX, valleyY);
    kg.addColorStop(0, `rgba(116, 92, 66, ${0.94 * foldAmt})`);
    kg.addColorStop(0.5, `rgba(164, 138, 106, ${0.92 * foldAmt})`);
    kg.addColorStop(1, `rgba(104, 82, 58, ${0.94 * foldAmt})`);
    ctx.fillStyle = kg;
    ctx.beginPath(); ctx.moveTo(noseX, noseY); ctx.lineTo(-valleyX, valleyY); ctx.lineTo(0, tailY); ctx.lineTo(valleyX, valleyY); ctx.closePath(); ctx.fill();
  }

  if (unfoldOut > 0.05) {
    const u = unfoldOut;
    ctx.fillStyle = `rgba(145, 118, 86, ${0.16 * u})`;
    ctx.beginPath(); ctx.moveTo(0, noseY); ctx.lineTo(wingLeftX, wingLeftY); ctx.lineTo(topLeftX, topLeftY); ctx.closePath(); ctx.fill();
    ctx.fillStyle = `rgba(120, 96, 68, ${0.22 * u})`;
    ctx.beginPath(); ctx.moveTo(0, noseY); ctx.lineTo(wingRightX, wingRightY); ctx.lineTo(baseW * 0.42, tailY); ctx.closePath(); ctx.fill();

    [[0, noseY, 0, tailY], [0, noseY, wingLeftX, wingLeftY], [0, noseY, wingRightX, wingRightY],
     [0, noseY, -baseW * 0.45, tailY], [0, noseY, baseW * 0.45, tailY], [topLeftX, -baseH * 0.14, topRightX, -baseH * 0.14]].forEach(([x1, y1, x2, y2]) => {
      ctx.strokeStyle = `rgba(88, 64, 40, ${0.48 * u})`; ctx.lineWidth = 1.4 * S;
      ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
      ctx.strokeStyle = `rgba(255, 252, 244, ${0.58 * u})`; ctx.lineWidth = 1.0 * S;
      ctx.beginPath(); ctx.moveTo(x1 - 1.3 * S, y1 - 0.6 * S); ctx.lineTo(x2 - 1.3 * S, y2 - 0.6 * S); ctx.stroke();
    });
  }

  if (hasBeenFolded > 0.02) {
    const creaseProgress = foldAmt > 0.2 ? clamp(foldAmt * 1.15, 0, 1) : lerp(0.55, 1.0, seg(time, 6.7, 7.9));
    const creaseIntensity = foldAmt > 0.2 ? 0.85 * foldAmt : (0.45 + 0.55 * seg(time, 6.8, 8.2));
    const endY = lerp(noseY + 4 * S, tailY - 2 * S, creaseProgress);
    ctx.save();
    ctx.strokeStyle = `rgba(255, 198, 102, ${creaseIntensity})`;
    ctx.shadowColor = '#f5a646';
    ctx.shadowBlur = (10 + 18 * creaseIntensity) * S;
    ctx.lineWidth = (1.8 + 1.8 * creaseIntensity) * S;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(0, noseY + 4 * S); ctx.lineTo(0, endY); ctx.stroke();
    ctx.restore();
  }

  ctx.strokeStyle = 'rgba(255, 255, 252, 0.80)';
  ctx.lineWidth = 1.45 * S;
  ctx.beginPath(); ctx.moveTo(wingLeftX, wingLeftY); ctx.lineTo(topLeftX, topLeftY); ctx.lineTo(noseX, noseY); ctx.lineTo(topRightX, topRightY); ctx.stroke();
  ctx.restore();
}
